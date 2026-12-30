const { Farmer_Ad, Farmer, Conversation, ConversationMessage, Message } = require("../models");
const { uploadSingleImage, deleteImage, deleteConversationMedia } = require("../config");
const { getIO } = require("../services/socket.service");
const { response } = require("../utils/helpers");
const {
  validateCreateAd,
  validatePayFee,
  validateUpdateAdStatus
} = require("../utils/validators");

const AD_FEE_PER_DAY = 100;
const DAY_IN_MS = 24 * 60 * 60 * 1000;

const validationMessage = error =>
  error.details.map(detail => detail.message).join(", ");

const getExpiresAt = durationDays => new Date(Date.now() + durationDays * DAY_IN_MS);

const expireAds = () =>
  Farmer_Ad.updateMany(
    { status: "active", expiresAt: { $ne: null, $lte: new Date() } },
    { $set: { status: "expired" } }
  );

module.exports = {
  createAd: async (req, res) => {
    const { value, error } = validateCreateAd(req.body);
    if (error) {
      return response.fail(res, validationMessage(error), 400);
    }

    if (!req.file) {
      return response.fail(res, "Ad image is required.", 400);
    }

    const { type, name, specs, price, durationDays } = value;

    const farmer = await Farmer.findById(req.farmer.id);
    if (!farmer) {
      return response.fail(res, "Farmer not found", 404);
    }

    if (!farmer.location || !farmer.location.label) {
      return response.fail(res, "Please set your location in profile before creating an ad.", 400);
    }

    const uploaded = await uploadSingleImage(req.file.buffer, "ads");

    const ad = await Farmer_Ad.create({
      farmer: farmer._id,
      type,
      name,
      specs: specs || "",
      image: uploaded.secure_url,
      image_public_id: uploaded.public_id,
      location: farmer.location.label,
      price,
      fee: durationDays * AD_FEE_PER_DAY,
      durationDays,
      expiresAt: getExpiresAt(durationDays),
      feePaid: true,
      status: "active",
    });

    return response.success(res, "Ad created successfully.", 201, { ad });
  },

  payFee: async (req, res) => {
    const { value, error } = validatePayFee(req.body);
    if (error) {
      return response.fail(res, validationMessage(error), 400);
    }

    const ad = await Farmer_Ad.findOne({ _id: value.adId, farmer: req.farmer.id });

    if (!ad) {
      return response.fail(res, "Ad not found", 404);
    }

    if (ad.status !== "pending_payment") {
      return response.fail(res, "Only ads pending payment can be activated.", 400);
    }

    const durationDays = Number(ad.durationDays);

    if (!durationDays) {
      return response.fail(res, "Ad duration is missing. Please create the ad again.", 400);
    }

    ad.fee = durationDays * AD_FEE_PER_DAY;
    ad.feePaid = true;
    ad.status = "active";
    ad.expiresAt = getExpiresAt(durationDays);

    await ad.save();

    return response.success(res, "Ad fee paid and ad activated successfully.", 200, { ad });
  },

  getAds: async (req, res) => {
    await expireAds();

    const ads = await Farmer_Ad.find({ status: "active" })
      .populate("farmer", "name profile_image location")
      .sort({ createdAt: -1 })
      .lean();

    return response.success(res, "Ads fetched successfully", 200, { ads });
  },

  getAdDetail: async (req, res) => {
    await expireAds();

    const ad = await Farmer_Ad.findOne({ _id: req.params.id, status: "active" })
      .populate("farmer", "name profile_image location")
      .lean();

    if (!ad) {
      return response.fail(res, "Ad not found", 404);
    }

    return response.success(res, "Ad fetched successfully", 200, { ad });
  },

  getMyAds: async (req, res) => {
    await expireAds();

    const ads = await Farmer_Ad.find({ farmer: req.farmer.id })
      .sort({ createdAt: -1 })
      .lean();

    return response.success(res, "My ads fetched successfully", 200, { ads });
  },

  updateAdStatus: async (req, res) => {
    const { value, error } = validateUpdateAdStatus(req.body);
    if (error) {
      return response.fail(res, validationMessage(error), 400);
    }

    await expireAds();

    const { status } = value;

    const ad = await Farmer_Ad.findOne({ _id: req.params.id, farmer: req.farmer.id });

    if (!ad) {
      return response.fail(res, "Ad not found", 404);
    }

    if (ad.status === "pending_payment") {
      return response.fail(res, "Pay the ad fee before changing its status.", 400);
    }

    if (status === "active" && ad.status !== "active") {
      return response.fail(
        res,
        "Expired or sold ads cannot be reactivated. Please create a new ad.",
        400
      );
    }

    ad.status = status;
    await ad.save();

    return response.success(res, "Ad updated successfully", 200, { ad });
  },

  deleteAd: async (req, res) => {
    const ad = await Farmer_Ad.findOneAndDelete({ _id: req.params.id, farmer: req.farmer.id });

    if (!ad) {
      return response.fail(res, "Ad not found", 404);
    }

    const conversations = await Conversation.find({ ad: ad._id })
      .select("_id participants")
      .lean();
    const conversationIds = conversations.map((conversation) => conversation._id);

    let mediaUrls = [];

    if (conversationIds.length) {
      const messages = await ConversationMessage.find({
        conversation: { $in: conversationIds }
      })
        .select("mediaUrls")
        .lean();

      mediaUrls = messages.flatMap((message) => message.mediaUrls || []);

      await ConversationMessage.deleteMany({ conversation: { $in: conversationIds } });
      await Conversation.deleteMany({ _id: { $in: conversationIds } });
    }

    await Message.deleteMany({ ad: ad._id }).catch(() => { });

    const io = getIO();
    if (io) {
      conversations.forEach((conversation) => {
        const payload = {
          conversationId: String(conversation._id),
          adId: String(ad._id)
        };

        conversation.participants.forEach((participantId) => {
          io.to(String(participantId)).emit("conversation:deleted", payload);
        });
      });
    }

    if (mediaUrls.length) {
      await deleteConversationMedia(mediaUrls).catch(() => { });
    }

    if (ad.image_public_id) {
      await deleteImage(ad.image_public_id).catch(() => { });
    }

    return response.success(res, "Ad deleted successfully", 200);
  },
}
