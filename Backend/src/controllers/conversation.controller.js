const { Conversation, ConversationMessage, Farmer, Farmer_Ad } = require("../models");
const { getIO } = require("../services/socket.service");
const { uploadAudio, uploadSingleImage } = require("../config");
const { response } = require("../utils/helpers");

const PARTICIPANT_FIELDS = "name profile_image";
const LAST_MESSAGE_FIELDS = "text type status sender createdAt deletedForEveryone";
const AD_FIELDS = "name image type status location";

const toMessageDTO = (message) => {
    const sender = message.sender && message.sender._id
        ? {
            id: message.sender._id,
            name: message.sender.name,
            profile_image: message.sender.profile_image
        }
        : message.sender || null;

    const replyTo = message.replyTo && message.replyTo._id
        ? {
            id: message.replyTo._id,
            text: message.replyTo.text,
            type: message.replyTo.type,
            senderId:
                (message.replyTo.sender && message.replyTo.sender._id) ||
                message.replyTo.sender ||
                null
        }
        : null;

    return {
        id: message._id,
        conversationId: message.conversation,
        senderId: (message.sender && message.sender._id) || message.sender,
        sender,
        type: message.type,
        text: message.deletedForEveryone ? "" : message.text,
        mediaUrls: message.deletedForEveryone ? [] : message.mediaUrls,
        duration: message.duration,
        status: message.status,
        edited: message.edited,
        pinned: message.pinned,
        deleted: message.deletedForEveryone,
        starredBy: (message.starredBy || []).map((id) => id.toString()),
        replyTo,
        createdAt: message.createdAt
    };
};

const persistAndBroadcastMessage = async ({
    conversationId,
    farmerId,
    recipientId,
    type = "text",
    text = "",
    mediaUrls = [],
    duration = null,
    replyTo = null
}) => {
    const message = await ConversationMessage.create({
        conversation: conversationId,
        sender: farmerId,
        type,
        text,
        mediaUrls: Array.isArray(mediaUrls) ? mediaUrls : [],
        duration: duration ?? null,
        replyTo: replyTo || null,
        status: "sent"
    });

    await Conversation.findByIdAndUpdate(conversationId, { lastMessage: message._id });

    await message.populate([
        { path: "sender", select: "name profile_image" },
        { path: "replyTo", select: "text type sender" }
    ]);

    const dto = toMessageDTO(message);

    const io = getIO();
    if (io) {
        io.to(`conversation:${conversationId}`)
            .to(String(farmerId))
            .to(String(recipientId || farmerId))
            .emit("message:new", { message: dto });
    }

    return dto;
};

const toAdSummary = (ad) => {
    if (!ad || !ad.name) return null;
    return {
        id: ad._id,
        name: ad.name,
        image: ad.image,
        type: ad.type,
        status: ad.status,
        location: ad.location
    };
};

const toConversationSummary = async (conversation, farmerId) => {
    const other = conversation.participants.find(
        (p) => p._id.toString() !== farmerId.toString()
    );

    const unreadCount = await ConversationMessage.countDocuments({
        conversation: conversation._id,
        sender: { $ne: farmerId },
        status: { $ne: "read" },
        deletedFor: { $ne: farmerId }
    });

    const lastMessage = conversation.lastMessage && !conversation.lastMessage.deletedForEveryone
        ? {
            text: conversation.lastMessage.text,
            type: conversation.lastMessage.type,
            senderId: conversation.lastMessage.sender,
            createdAt: conversation.lastMessage.createdAt
        }
        : null;

    return {
        id: conversation._id,
        farmer: other && {
            id: other._id,
            name: other.name,
            avatar: other.profile_image
        },
        ad: toAdSummary(conversation.ad),
        lastMessage,
        unreadCount,
        updatedAt: conversation.updatedAt
    };
};

module.exports = {

    listConversations: async (req, res) => {
        const farmerId = req.farmer.id;
        const conversations = await Conversation.find({
            participants: farmerId,
            archivedBy: { $ne: farmerId }
        })
            .sort({ updatedAt: -1 })
            .populate("participants", PARTICIPANT_FIELDS)
            .populate("ad", AD_FIELDS)
            .populate({ path: "lastMessage", select: LAST_MESSAGE_FIELDS });

        const summaries = await Promise.all(
            conversations
                .filter((c) => c.participants.length === 2)
                .map((c) => toConversationSummary(c, farmerId))
        );

        return response.success(res, "Conversations fetched successfully", 200, {
            conversations: summaries
        });
    },

    startConversation: async (req, res) => {
        const farmerId = req.farmer.id;
        const { participantId, adId } = req.body;

        if (!participantId) {
            return response.fail(res, "participantId is required", 400);
        }

        if (String(participantId) === String(farmerId)) {
            return response.fail(res, "You can't start a conversation with yourself", 400);
        }

        const participant = await Farmer.findById(participantId);
        if (!participant) {
            return response.fail(res, "Farmer not found", 404);
        }

        let ad = null;
        if (adId) {
            ad = await Farmer_Ad.findOne({ _id: adId, status: "active" });
            if (!ad) {
                return response.fail(res, "Ad not found or is no longer active", 404);
            }
            if (String(ad.farmer) !== String(participantId)) {
                return response.fail(res, "The selected farmer does not own this ad", 400);
            }
        }

        let conversation = await Conversation.findOne({
            participants: { $all: [farmerId, participantId], $size: 2 },
            ad: ad ? ad._id : null
        });

        if (!conversation) {
            conversation = await Conversation.create({
                participants: [farmerId, participantId],
                ad: ad ? ad._id : null
            });
        }

        await conversation.populate([
            { path: "participants", select: PARTICIPANT_FIELDS },
            { path: "ad", select: AD_FIELDS },
            { path: "lastMessage", select: LAST_MESSAGE_FIELDS }
        ]);

        const summary = await toConversationSummary(conversation, farmerId);

        const io = getIO();
        if (io) {
            const summaryForParticipant = await toConversationSummary(conversation, participantId);
            io.to(String(participantId)).emit("conversation:new", { conversation: summaryForParticipant });
            io.to(String(farmerId)).emit("conversation:new", { conversation: summary });
        }

        return response.success(res, "Conversation started", 200, { conversation: summary });
    },

    getConversation: async (req, res) => {
        const farmerId = req.farmer.id;
        const { conversationId } = req.params;

        const conversation = await Conversation.findById(conversationId)
            .populate("participants", PARTICIPANT_FIELDS)
            .populate("ad", AD_FIELDS)
            .populate({ path: "lastMessage", select: LAST_MESSAGE_FIELDS });

        if (!conversation) {
            return response.fail(res, "Conversation not found", 404);
        }

        if (!conversation.participants.some((p) => p._id.toString() === farmerId.toString())) {
            return response.fail(res, "You are not part of this conversation", 403);
        }

        const summary = await toConversationSummary(conversation, farmerId);

        return response.success(res, "Conversation fetched successfully", 200, { conversation: summary });
    },
    getMessages: async (req, res) => {
        const farmerId = req.farmer.id;
        const { conversationId } = req.params;
        const { before, limit } = req.query;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return response.fail(res, "Conversation not found", 404);
        }

        if (!conversation.participants.some((p) => p.toString() === farmerId.toString())) {
            return response.fail(res, "You are not part of this conversation", 403);
        }

        const query = {
            conversation: conversationId,
            deletedFor: { $ne: farmerId }
        };

        if (before) {
            query.createdAt = { $lt: new Date(before) };
        }

        const parsedLimit = Number(limit);
        const messageLimit = Number.isFinite(parsedLimit) && parsedLimit > 0
            ? Math.min(Math.floor(parsedLimit), 100)
            : 30;

        const messages = await ConversationMessage.find(query)
            .sort({ createdAt: -1 })
            .limit(messageLimit)
            .populate("sender", "name profile_image")
            .populate({ path: "replyTo", select: "text type sender" });

        return response.success(res, "Messages fetched successfully", 200, {
            messages: messages.reverse().map(toMessageDTO)
        });
    },

    sendMessage: async (req, res) => {
        const farmerId = req.farmer.id;
        const { conversationId } = req.params;
        const { text, type = "text", mediaUrls, duration, replyTo } = req.body;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return response.fail(res, "Conversation not found", 404);
        }

        if (!conversation.participants.some((p) => p.toString() === farmerId.toString())) {
            return response.fail(res, "You are not part of this conversation", 403);
        }

        const trimmedText = typeof text === "string" ? text.trim() : "";
        const messageType = ["text", "image", "audio"].includes(type) ? type : "text";

        if (messageType === "text" && !trimmedText) {
            return response.fail(res, "Message text is required", 400);
        }

        if (messageType !== "text" && (!Array.isArray(mediaUrls) || mediaUrls.length === 0)) {
            return response.fail(res, "Media URL is required", 400);
        }

        const recipientId = conversation.participants.find(
            (p) => p.toString() !== farmerId.toString()
        );

        const dto = await persistAndBroadcastMessage({
            conversationId,
            farmerId,
            recipientId,
            type: messageType,
            text: trimmedText,
            mediaUrls,
            duration,
            replyTo
        });

        return response.success(res, "Message sent", 201, { message: dto });
    },

    sendAudioMessage: async (req, res) => {
        const farmerId = req.farmer.id;
        const { conversationId } = req.params;
        const { duration } = req.body;

        if (!req.file) {
            return response.fail(res, "Audio file is required", 400);
        }

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return response.fail(res, "Conversation not found", 404);
        }

        if (!conversation.participants.some((p) => p.toString() === farmerId.toString())) {
            return response.fail(res, "You are not part of this conversation", 403);
        }

        const uploaded = await uploadAudio(
            req.file.buffer,
            "conversations/audio",
            req.file.mimetype
        );

        const recipientId = conversation.participants.find(
            (p) => p.toString() !== farmerId.toString()
        );

        const dto = await persistAndBroadcastMessage({
            conversationId,
            farmerId,
            recipientId,
            type: "audio",
            text: "",
            mediaUrls: [uploaded.secure_url],
            duration: duration !== undefined && duration !== null && duration !== ""
                ? String(duration)
                : null
        });

        return response.success(res, "Voice message sent", 201, { message: dto });
    },

    sendImageMessage: async (req, res) => {
        const farmerId = req.farmer.id;
        const { conversationId } = req.params;

        if (!req.file) {
            return response.fail(res, "Image file is required", 400);
        }

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return response.fail(res, "Conversation not found", 404);
        }

        if (!conversation.participants.some((p) => p.toString() === farmerId.toString())) {
            return response.fail(res, "You are not part of this conversation", 403);
        }

        const uploaded = await uploadSingleImage(
            req.file.buffer,
            "conversations/images",
            req.file.mimetype
        );

        const recipientId = conversation.participants.find(
            (p) => p.toString() !== farmerId.toString()
        );

        const dto = await persistAndBroadcastMessage({
            conversationId,
            farmerId,
            recipientId,
            type: "image",
            text: "",
            mediaUrls: [uploaded.secure_url]
        });

        return response.success(res, "Image sent", 201, { message: dto });
    },

    markRead: async (req, res) => {
        const farmerId = req.farmer.id;
        const { conversationId } = req.params;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return response.fail(res, "Conversation not found", 404);
        }

        if (!conversation.participants.some((p) => p.toString() === farmerId.toString())) {
            return response.fail(res, "You are not part of this conversation", 403);
        }

        await ConversationMessage.updateMany(
            {
                conversation: conversationId,
                sender: { $ne: farmerId },
                status: { $ne: "read" }
            },
            { status: "read" }
        );

        const io = getIO();
        if (io) {
            io.to(`conversation:${conversationId}`).emit("message:read", {
                conversationId,
                readBy: farmerId
            });
        }

        return response.success(res, "Messages marked as read", 200);
    },

    archiveConversation: async (req, res) => {
        const farmerId = req.farmer.id;
        const { id } = req.params;

        const conversation = await Conversation.findById(id);
        if (!conversation) {
            return response.fail(res, "Conversation not found", 404);
        }

        if (!conversation.participants.some((p) => p.toString() === farmerId.toString())) {
            return response.fail(res, "You are not part of this conversation", 403);
        }

        const updated = await Conversation.findByIdAndUpdate(
            id,
            { $addToSet: { archivedBy: farmerId } },
            { new: true }
        );

        return response.success(res, "Conversation archived", 200, { conversation: updated });
    },

    unarchiveConversation: async (req, res) => {
        const farmerId = req.farmer.id;
        const { id } = req.params;

        const conversation = await Conversation.findById(id);
        if (!conversation) {
            return response.fail(res, "Conversation not found", 404);
        }

        if (!conversation.participants.some((p) => p.toString() === farmerId.toString())) {
            return response.fail(res, "You are not part of this conversation", 403);
        }

        const updated = await Conversation.findByIdAndUpdate(
            id,
            { $pull: { archivedBy: farmerId } },
            { new: true }
        );

        return response.success(res, "Conversation unarchived", 200, {
            conversation: updated
        });
    },

}