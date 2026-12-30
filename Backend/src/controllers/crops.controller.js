const { Crop, CropPartnership, Farmer, Notification } = require("../models");
const { response } = require("../utils/helpers");
const { getCropImageUrl } = require("../utils/constants/imageMapper");
const { getIO } = require("../services/socket.service");
const {
  validateCreateCrop,
  validateAddExpense,
  validateAddSale,
  validateAddSalePayment,
  validateInvitePartner,
} = require("../utils/validators");

const roundMoney = value => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const splitAmount = (amount, partnerSharePercent) => {
  const total = Number(amount) || 0;
  const partnerShare = roundMoney((total * Number(partnerSharePercent || 0)) / 100);

  return {
    ownerShare: roundMoney(total - partnerShare),
    partnerShare,
  };
};

const sumBy = (items, selector) =>
  (items || []).reduce((total, item) => total + (Number(selector(item)) || 0), 0);

const toPlain = value =>
  value && typeof value.toObject === "function" ? value.toObject() : value;

const serializeFarmer = farmer =>
  farmer
    ? {
        id: farmer._id,
        name: farmer.name,
        email: farmer.email,
        profile_image: farmer.profile_image,
        location: farmer.location,
      }
    : null;

const serializePartnership = partnership =>
  partnership
    ? {
        id: partnership._id,
        cropId: partnership.crop,
        ownerId: partnership.owner,
        partnerId: partnership.partner,
        partnerSharePercent: partnership.partnerSharePercent,
        ownerSharePercent: partnership.ownerSharePercent,
        status: partnership.status,
        active: partnership.active,
        invitedAt: partnership.invitedAt,
        respondedAt: partnership.respondedAt,
        endedAt: partnership.endedAt,
        endedBy: partnership.endedBy,
        closingSummary: partnership.closingSummary,
      }
    : null;

const canBePartner = farmer =>
  Boolean(
    farmer &&
      farmer.is_verified
  );

const emitToFarmers = (farmerIds, event, payload) => {
  const io = getIO();
  if (!io) return;

  [...new Set((farmerIds || []).filter(Boolean).map(String))].forEach(farmerId => {
    io.to(farmerId).emit(event, payload);
  });
};

const notifyFarmer = async (farmerId, { title, message, cropId, partnershipId }) => {
  try {
    const notification = await Notification.create({
      farmerId,
      type: "CROP_PARTNERSHIP",
      title,
      message,
      metadata: { cropId, partnershipId },
    });

    emitToFarmers([farmerId], "notification:new", {
      notificationId: notification._id,
      type: "CROP_PARTNERSHIP",
    });
  } catch (error) {
    console.error("Failed to create crop partnership notification:", error);
  }
};

const getAcceptedPartnership = cropId =>
  CropPartnership.findOne({ crop: cropId, status: "accepted", active: true });

const findCropAccess = async (cropId, farmerId) => {
  const crop = await Crop.findById(cropId);
  if (!crop) return null;

  if (String(crop.farmer) === String(farmerId)) {
    return {
      crop,
      role: "owner",
      partnership: await getAcceptedPartnership(crop._id),
    };
  }

  const partnership = await CropPartnership.findOne({
    crop: crop._id,
    partner: farmerId,
    status: "accepted",
    active: true,
  });

  if (!partnership) return null;

  return { crop, role: "partner", partnership };
};

const getRecordShares = (record, fallbackAmount) => {
  const hasStoredShares =
    record.ownerShare !== null &&
    record.ownerShare !== undefined &&
    record.partnerShare !== null &&
    record.partnerShare !== undefined;

  if (hasStoredShares) {
    return {
      ownerShare: Number(record.ownerShare),
      partnerShare: Number(record.partnerShare),
    };
  }

  return {
    ownerShare: Number(fallbackAmount) || 0,
    partnerShare: 0,
  };
};

const buildCropView = (crop, partnershipId = null) => {
  const now = Date.now();
  const plainCrop = toPlain(crop);
  const ownerId = plainCrop.farmer;
  const matchesPartnership = record =>
    !partnershipId || String(record.partnership) === String(partnershipId);

  const expenses = (plainCrop.expenses || [])
    .filter(matchesPartnership)
    .map(expense => {
      const shares = getRecordShares(expense, expense.amount);

      return {
        ...expense,
        paidBy: expense.paidBy || ownerId,
        ownerShare: shares.ownerShare,
        partnerShare: shares.partnerShare,
      };
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const totalExpenses = sumBy(expenses, expense => expense.amount);
  const ownerExpenseShare = sumBy(expenses, expense => expense.ownerShare);
  const partnerExpenseShare = sumBy(expenses, expense => expense.partnerShare);

  const breakdownMap = new Map();
  expenses.forEach(expense => {
    breakdownMap.set(
      expense.category,
      (breakdownMap.get(expense.category) || 0) + Number(expense.amount)
    );
  });
  const expenseBreakdown = Array.from(breakdownMap, ([label, amount]) => ({ label, amount }));

  const sales = (plainCrop.sales || [])
    .filter(matchesPartnership)
    .map(sale => {
      const totalAmount = Number(sale.totalAmount) || 0;
      const saleShares = getRecordShares(sale, totalAmount);
      const salePartnerRatio =
        totalAmount > 0 ? Number(saleShares.partnerShare) / totalAmount : 0;

      const payments = (sale.payments || [])
        .filter(payment => !partnershipId || String(payment.partnership) === String(partnershipId))
        .map(payment => {
        const paymentAmount = Number(payment.amount) || 0;
        const paymentHasShares =
          payment.ownerShare !== null &&
          payment.ownerShare !== undefined &&
          payment.partnerShare !== null &&
          payment.partnerShare !== undefined;

        let paymentShares;

        if (paymentHasShares) {
          paymentShares = {
            ownerShare: Number(payment.ownerShare),
            partnerShare: Number(payment.partnerShare),
          };
        } else if (saleShares.partnerShare > 0) {
          const partnerShare = roundMoney(paymentAmount * salePartnerRatio);
          paymentShares = {
            ownerShare: roundMoney(paymentAmount - partnerShare),
            partnerShare,
          };
        } else {
          paymentShares = { ownerShare: paymentAmount, partnerShare: 0 };
        }

        return {
          ...payment,
          receivedBy: payment.receivedBy || ownerId,
          ownerShare: paymentShares.ownerShare,
          partnerShare: paymentShares.partnerShare,
        };
      });

      const amountPaid = sumBy(payments, payment => payment.amount);

      return {
        ...sale,
        id: sale._id,
        ownerShare: saleShares.ownerShare,
        partnerShare: saleShares.partnerShare,
        payments,
        amountPaid,
        amountPending: Math.max(0, totalAmount - amountPaid),
      };
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const totalSalesAmount = sumBy(sales, sale => sale.totalAmount);
  const totalSalesPaid = sumBy(sales, sale => sale.amountPaid);
  const totalSalesPending = sumBy(sales, sale => sale.amountPending);
  const ownerRevenueShare = sumBy(sales, sale => sale.ownerShare);
  const partnerRevenueShare = sumBy(sales, sale => sale.partnerShare);
  const ownerProfitShare = roundMoney(ownerRevenueShare - ownerExpenseShare);
  const partnerProfitShare = roundMoney(partnerRevenueShare - partnerExpenseShare);
  const budgetUsedPercent =
    plainCrop.budget > 0 ? Math.round((totalExpenses / plainCrop.budget) * 100) : null;

  const lastExpense = expenses[0];
  const lastActivity = lastExpense ? lastExpense.category : "Added";
  const lastActivityDate = lastExpense ? lastExpense.date : plainCrop.createdAt;
  const lastActivityDaysAgo = Math.max(
    0,
    Math.round((now - new Date(lastActivityDate).getTime()) / 86400000)
  );

  return {
    id: plainCrop._id,
    imageUrl: plainCrop.imageUrl,
    name: plainCrop.name,
    location: plainCrop.location,
    budget: plainCrop.budget,
    budgetUsedPercent,
    totalExpenses,
    ownerExpenseShare,
    partnerExpenseShare,
    expenseBreakdown,
    expenses,
    totalSalesAmount,
    totalSalesPaid,
    totalSalesPending,
    ownerRevenueShare,
    partnerRevenueShare,
    ownerProfitShare,
    partnerProfitShare,
    sales,
    lastActivity,
    lastActivityDaysAgo,
    createdAt: plainCrop.createdAt,
    ownerId: plainCrop.farmer,
  };
};

const buildPartnershipSummary = (crop, partnership) => {
  const plainCrop = toPlain(crop);
  const partnershipId = String(partnership._id);
  const ownerId = String(partnership.owner);
  const partnerId = String(partnership.partner);

  const expenses = (plainCrop.expenses || []).filter(
    expense => expense.partnership && String(expense.partnership) === partnershipId
  );

  const sales = (plainCrop.sales || []).filter(
    sale => sale.partnership && String(sale.partnership) === partnershipId
  );

  const payments = [];

  (plainCrop.sales || []).forEach(sale => {
    (sale.payments || []).forEach(payment => {
      if (payment.partnership && String(payment.partnership) === partnershipId) {
        payments.push(payment);
      }
    });
  });

  const normalizedExpenses = expenses.map(expense => ({
    ...expense,
    ...getRecordShares(expense, expense.amount),
    paidById: String(expense.paidBy || ownerId),
  }));

  const normalizedPayments = payments.map(payment => ({
    ...payment,
    ...getRecordShares(payment, payment.amount),
    receivedById: String(payment.receivedBy || ownerId),
  }));

  const normalizedSales = sales.map(sale => ({
    ...sale,
    ...getRecordShares(sale, sale.totalAmount),
  }));

  const totalExpenses = sumBy(normalizedExpenses, item => item.amount);
  const totalSalesAmount = sumBy(normalizedSales, item => item.totalAmount);
  const totalSalesPaid = sumBy(normalizedPayments, item => item.amount);

  const ownerExpenseShare = sumBy(normalizedExpenses, item => item.ownerShare);
  const partnerExpenseShare = sumBy(normalizedExpenses, item => item.partnerShare);
  const ownerRevenueShare = sumBy(normalizedSales, item => item.ownerShare);
  const partnerRevenueShare = sumBy(normalizedSales, item => item.partnerShare);

  const ownerPaidExpenses = sumBy(
    normalizedExpenses.filter(item => item.paidById === ownerId),
    item => item.amount
  );
  const partnerPaidExpenses = sumBy(
    normalizedExpenses.filter(item => item.paidById === partnerId),
    item => item.amount
  );
  const ownerReceivedPayments = sumBy(
    normalizedPayments.filter(item => item.receivedById === ownerId),
    item => item.amount
  );
  const partnerReceivedPayments = sumBy(
    normalizedPayments.filter(item => item.receivedById === partnerId),
    item => item.amount
  );

  let partnerOwesOwner = 0;
  let ownerOwesPartner = 0;

  normalizedExpenses.forEach(expense => {
    if (expense.paidById === ownerId) {
      partnerOwesOwner += expense.partnerShare;
    } else if (expense.paidById === partnerId) {
      ownerOwesPartner += expense.ownerShare;
    }
  });

  normalizedPayments.forEach(payment => {
    if (payment.receivedById === ownerId) {
      ownerOwesPartner += payment.partnerShare;
    } else if (payment.receivedById === partnerId) {
      partnerOwesOwner += payment.ownerShare;
    }
  });

  partnerOwesOwner = roundMoney(partnerOwesOwner);
  ownerOwesPartner = roundMoney(ownerOwesPartner);

  const netBalance = roundMoney(partnerOwesOwner - ownerOwesPartner);

  return {
    partnershipId: partnership._id,
    partnerSharePercent: partnership.partnerSharePercent,
    ownerSharePercent: partnership.ownerSharePercent,
    totalExpenses,
    totalSalesAmount,
    totalSalesPaid,
    totalSalesPending: Math.max(0, totalSalesAmount - totalSalesPaid),
    ownerExpenseShare,
    partnerExpenseShare,
    ownerRevenueShare,
    partnerRevenueShare,
    ownerProfitShare: roundMoney(ownerRevenueShare - ownerExpenseShare),
    partnerProfitShare: roundMoney(partnerRevenueShare - partnerExpenseShare),
    ownerPaidExpenses,
    partnerPaidExpenses,
    ownerReceivedPayments,
    partnerReceivedPayments,
    partnerOwesOwner,
    ownerOwesPartner,
    netBalance,
    balanceAmount: Math.abs(netBalance),
    balanceDirection:
      netBalance > 0
        ? "partner_owes_owner"
        : netBalance < 0
          ? "owner_owes_partner"
          : "settled",
  };
};

const buildCropDetail = async (crop, role, partnership) => {
  const owner = await Farmer.findById(crop.farmer)
    .select("name email profile_image location")
    .lean();

  const partner = partnership
    ? await Farmer.findById(partnership.partner)
        .select("name email profile_image location")
        .lean()
    : null;

  const partnershipHistory =
    role === "owner"
      ? await CropPartnership.find({ crop: crop._id }).sort({ createdAt: -1 }).lean()
      : [];

  const farmerIds = new Set();
  farmerIds.add(String(crop.farmer));
  if (partnership) farmerIds.add(String(partnership.partner));

  (crop.expenses || []).forEach(expense => {
    if (expense.paidBy) farmerIds.add(String(expense.paidBy));
  });
  (crop.sales || []).forEach(sale => {
    (sale.payments || []).forEach(payment => {
      if (payment.receivedBy) farmerIds.add(String(payment.receivedBy));
    });
  });
  partnershipHistory.forEach(item => {
    farmerIds.add(String(item.owner));
    farmerIds.add(String(item.partner));
  });

  const farmers = await Farmer.find({ _id: { $in: [...farmerIds] } })
    .select("name email profile_image location")
    .lean();

  const participants = {};
  farmers.forEach(farmer => {
    participants[String(farmer._id)] = serializeFarmer(farmer);
  });

  const partnershipSummary = partnership
    ? buildPartnershipSummary(crop, partnership)
    : null;

  return {
    ...buildCropView(crop, role === "partner" ? partnership?._id : null),
    role,
    canManage: role === "owner",
    owner: serializeFarmer(owner),
    partner: serializeFarmer(partner),
    partnership: serializePartnership(partnership),
    partnershipSummary,
    partnershipHistory: partnershipHistory.map(item => ({
      ...serializePartnership(item),
      owner: participants[String(item.owner)] || null,
      partner: participants[String(item.partner)] || null,
    })),
    participants,
  };
};

const backfillCropSplits = (crop, partnership) => {
  const partnershipId = partnership._id;
  const ownerId = crop.farmer;

  (crop.expenses || []).forEach(expense => {
    if (!expense.partnership) {
      const shares = splitAmount(expense.amount, partnership.partnerSharePercent);
      expense.partnership = partnershipId;
      if (!expense.paidBy) expense.paidBy = ownerId;
      expense.ownerShare = shares.ownerShare;
      expense.partnerShare = shares.partnerShare;
    }
  });

  (crop.sales || []).forEach(sale => {
    let salePartnerPercent = partnership.partnerSharePercent;

    if (!sale.partnership) {
      const shares = splitAmount(sale.totalAmount, partnership.partnerSharePercent);
      sale.partnership = partnershipId;
      sale.ownerShare = shares.ownerShare;
      sale.partnerShare = shares.partnerShare;
    } else {
      const totalAmount = Number(sale.totalAmount) || 0;
      salePartnerPercent =
        totalAmount > 0 && sale.partnerShare !== null && sale.partnerShare !== undefined
          ? (Number(sale.partnerShare) / totalAmount) * 100
          : partnership.partnerSharePercent;
    }

    (sale.payments || []).forEach(payment => {
      if (!payment.partnership) {
        const shares = splitAmount(payment.amount, salePartnerPercent);
        payment.partnership = sale.partnership || partnershipId;
        if (!payment.receivedBy) payment.receivedBy = ownerId;
        payment.ownerShare = shares.ownerShare;
        payment.partnerShare = shares.partnerShare;
      }
    });
  });

  crop.markModified("expenses");
  crop.markModified("sales");
};

const getPartnerIdsForCrop = async cropId => {
  const partnerships = await CropPartnership.find({
    crop: cropId,
    status: "accepted",
    active: true,
  })
    .select("partner")
    .lean();

  return partnerships.map(item => item.partner);
};

const emitCropUpdated = async (crop, event = "crop:updated", extra = {}) => {
  const partnerIds = await getPartnerIdsForCrop(crop._id);
  emitToFarmers([crop.farmer, ...partnerIds], event, {
    cropId: crop._id,
    ...extra,
  });
};

const serializeRequest = (partnership, side) => ({
  id: partnership._id,
  crop: partnership.crop
    ? {
        id: partnership.crop._id,
        name: partnership.crop.name,
        imageUrl: partnership.crop.imageUrl,
        location: partnership.crop.location,
      }
    : null,
  counterpart:
    side === "incoming"
      ? serializeFarmer(partnership.owner)
      : serializeFarmer(partnership.partner),
  partnerSharePercent: partnership.partnerSharePercent,
  ownerSharePercent: partnership.ownerSharePercent,
  status: partnership.status,
  invitedAt: partnership.invitedAt,
  createdAt: partnership.createdAt,
});

module.exports = {
  getCrops: async (req, res) => {
    const ownedCrops = await Crop.find({ farmer: req.farmer.id }).lean();
    const sharedPartnerships = await CropPartnership.find({
      partner: req.farmer.id,
      status: "accepted",
      active: true,
    })
      .populate("crop")
      .lean();

    const entries = [
      ...ownedCrops.map(crop => ({ crop, role: "owner", partnershipId: null })),
      ...sharedPartnerships
        .filter(partnership => partnership.crop)
        .map(partnership => ({
          crop: partnership.crop,
          role: "partner",
          partnershipId: partnership._id,
        })),
    ].sort((a, b) => new Date(b.crop.createdAt) - new Date(a.crop.createdAt));

    const crops = entries.map(({ crop, role, partnershipId }) => ({
      ...buildCropView(crop, partnershipId),
      role,
    }));

    return response.success(res, "Crops fetched successfully", 200, { crops });
  },
  createCrop: async (req, res) => {
    const { value, error } = validateCreateCrop(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { name, location, budget } = value;

    const crop = await Crop.create({
      farmer: req.farmer.id,
      name,
      location,
      budget: budget || 0,
      imageUrl: getCropImageUrl(name),
    });

    const detail = await buildCropDetail(crop, "owner", null);
    return response.success(res, "Crop added successfully", 201, { crop: detail });
  },
  getCropDetail: async (req, res) => {
    const access = await findCropAccess(req.params.cropId, req.farmer.id);
    if (!access) {
      return response.fail(res, "Crop not found", 404);
    }

    const detail = await buildCropDetail(access.crop, access.role, access.partnership);
    return response.success(res, "Crop fetched successfully", 200, { crop: detail });
  },
  searchPartner: async (req, res) => {
    const email = String(req.query.email || "").trim().toLowerCase();

    if (!email) {
      return response.fail(res, "Email is required", 400);
    }

    if (req.query.cropId) {
      const crop = await Crop.findOne({
        _id: req.query.cropId,
        farmer: req.farmer.id,
      }).lean();

      if (!crop) {
        return response.fail(res, "Crop not found", 404);
      }

      const activePartnership = await CropPartnership.findOne({
        crop: crop._id,
        active: true,
      }).lean();

      if (activePartnership) {
        return response.fail(
          res,
          "This crop already has an active partner or pending invitation.",
          409
        );
      }
    }

    const farmer = await Farmer.findOne({ email })
      .select("name email profile_image location is_verified")
      .lean();

    if (
      !farmer ||
      String(farmer._id) === String(req.farmer.id) ||
      !canBePartner(farmer)
    ) {
      return response.fail(res, "No eligible farmer found with this email.", 404);
    }

    return response.success(res, "Farmer found successfully", 200, {
      farmer: serializeFarmer(farmer),
    });
  },
  getPartnershipRequests: async (req, res) => {
    const incoming = await CropPartnership.find({
      partner: req.farmer.id,
      status: "pending",
      active: true,
    })
      .populate("crop", "name imageUrl location")
      .populate("owner", "name email profile_image location")
      .sort({ createdAt: -1 })
      .lean();

    const outgoing = await CropPartnership.find({
      owner: req.farmer.id,
      status: "pending",
      active: true,
    })
      .populate("crop", "name imageUrl location")
      .populate("partner", "name email profile_image location")
      .sort({ createdAt: -1 })
      .lean();

    return response.success(res, "Partnership requests fetched successfully", 200, {
      incoming: incoming.map(item => serializeRequest(item, "incoming")),
      outgoing: outgoing.map(item => serializeRequest(item, "outgoing")),
    });
  },
  invitePartner: async (req, res) => {
    const { value, error } = validateInvitePartner(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const crop = await Crop.findOne({
      _id: req.params.cropId,
      farmer: req.farmer.id,
    });

    if (!crop) {
      return response.fail(res, "Crop not found", 404);
    }

    const activePartnership = await CropPartnership.findOne({
      crop: crop._id,
      active: true,
    });

    if (activePartnership) {
      return response.fail(
        res,
        "This crop already has an active partner or pending invitation.",
        409
      );
    }

    const partner = await Farmer.findOne({ email: value.email })
      .select("name email profile_image location is_verified")
      .lean();

    if (
      !partner ||
      String(partner._id) === String(req.farmer.id) ||
      !canBePartner(partner)
    ) {
      return response.fail(res, "No eligible farmer found with this email.", 404);
    }

    let partnership;

    try {
      partnership = await CropPartnership.create({
        crop: crop._id,
        owner: req.farmer.id,
        partner: partner._id,
        partnerSharePercent: value.partnerSharePercent,
        ownerSharePercent: roundMoney(100 - value.partnerSharePercent),
        status: "pending",
        active: true,
      });
    } catch (error) {
      if (error.code === 11000) {
        return response.fail(
          res,
          "This crop already has an active partner or pending invitation.",
          409
        );
      }
      throw error;
    }

    const owner = await Farmer.findById(req.farmer.id).select("name").lean();

    await notifyFarmer(partner._id, {
      title: "Crop partnership invitation",
      message: `${owner?.name || "A farmer"} invited you to partner on ${crop.name}.`,
      cropId: crop._id,
      partnershipId: partnership._id,
    });

    emitToFarmers([partner._id], "crop:partnership:request", {
      partnershipId: partnership._id,
      cropId: crop._id,
      cropName: crop.name,
    });

    return response.success(res, "Partnership invitation sent successfully", 201, {
      partnership: serializePartnership(partnership),
    });
  },
  acceptPartnership: async (req, res) => {
    const partnership = await CropPartnership.findOne({
      _id: req.params.id,
      partner: req.farmer.id,
      status: "pending",
      active: true,
    });

    if (!partnership) {
      return response.fail(res, "Partnership request not found", 404);
    }

    const crop = await Crop.findById(partnership.crop);
    if (!crop) {
      partnership.status = "cancelled";
      partnership.active = false;
      partnership.endedAt = new Date();
      partnership.endedBy = req.farmer.id;
      await partnership.save();
      return response.fail(res, "Crop not found", 404);
    }

    backfillCropSplits(crop, partnership);

    partnership.status = "accepted";
    partnership.respondedAt = new Date();

    await crop.save();
    await partnership.save();

    const partner = await Farmer.findById(partnership.partner).select("name").lean();

    await notifyFarmer(partnership.owner, {
      title: "Crop partnership accepted",
      message: `${partner?.name || "Your partner"} accepted the partnership for ${crop.name}.`,
      cropId: crop._id,
      partnershipId: partnership._id,
    });

    emitToFarmers([partnership.owner, partnership.partner], "crop:partnership:accepted", {
      partnershipId: partnership._id,
      cropId: crop._id,
    });
    emitToFarmers([partnership.owner, partnership.partner], "crop:updated", {
      cropId: crop._id,
    });

    return response.success(res, "Partnership request accepted", 200, {
      partnership: serializePartnership(partnership),
    });
  },
  rejectPartnership: async (req, res) => {
    const partnership = await CropPartnership.findOne({
      _id: req.params.id,
      partner: req.farmer.id,
      status: "pending",
      active: true,
    });

    if (!partnership) {
      return response.fail(res, "Partnership request not found", 404);
    }

    partnership.status = "rejected";
    partnership.active = false;
    partnership.respondedAt = new Date();
    partnership.endedAt = new Date();
    partnership.endedBy = req.farmer.id;
    await partnership.save();

    const partner = await Farmer.findById(partnership.partner).select("name").lean();

    await notifyFarmer(partnership.owner, {
      title: "Crop partnership rejected",
      message: `${partner?.name || "A farmer"} rejected the partnership invitation.`,
      cropId: partnership.crop,
      partnershipId: partnership._id,
    });

    emitToFarmers([partnership.owner, partnership.partner], "crop:partnership:rejected", {
      partnershipId: partnership._id,
      cropId: partnership.crop,
    });

    return response.success(res, "Partnership request rejected", 200);
  },
  cancelPartnershipRequest: async (req, res) => {
    const partnership = await CropPartnership.findOne({
      _id: req.params.id,
      owner: req.farmer.id,
      status: "pending",
      active: true,
    });

    if (!partnership) {
      return response.fail(res, "Partnership request not found", 404);
    }

    partnership.status = "cancelled";
    partnership.active = false;
    partnership.endedAt = new Date();
    partnership.endedBy = req.farmer.id;
    await partnership.save();

    await notifyFarmer(partnership.partner, {
      title: "Crop partnership invitation cancelled",
      message: "A crop partnership invitation was cancelled.",
      cropId: partnership.crop,
      partnershipId: partnership._id,
    });

    emitToFarmers([partnership.owner, partnership.partner], "crop:partnership:cancelled", {
      partnershipId: partnership._id,
      cropId: partnership.crop,
    });

    return response.success(res, "Partnership invitation cancelled", 200);
  },
  removePartner: async (req, res) => {
    const crop = await Crop.findOne({
      _id: req.params.cropId,
      farmer: req.farmer.id,
    });

    if (!crop) {
      return response.fail(res, "Crop not found", 404);
    }

    const partnership = await getAcceptedPartnership(crop._id);
    if (!partnership) {
      return response.fail(res, "Active partnership not found", 404);
    }

    partnership.closingSummary = buildPartnershipSummary(crop, partnership);
    partnership.status = "removed";
    partnership.active = false;
    partnership.endedAt = new Date();
    partnership.endedBy = req.farmer.id;
    await partnership.save();

    const owner = await Farmer.findById(req.farmer.id).select("name").lean();

    await notifyFarmer(partnership.partner, {
      title: "Crop partnership ended",
      message: `${owner?.name || "The crop owner"} removed you from the partnership for ${crop.name}.`,
      cropId: crop._id,
      partnershipId: partnership._id,
    });

    emitToFarmers([partnership.owner, partnership.partner], "crop:partnership:ended", {
      partnershipId: partnership._id,
      cropId: crop._id,
      reason: "removed",
    });
    emitToFarmers([partnership.owner], "crop:updated", { cropId: crop._id });

    return response.success(res, "Partner removed successfully", 200);
  },
  leavePartnership: async (req, res) => {
    const partnership = await CropPartnership.findOne({
      crop: req.params.cropId,
      partner: req.farmer.id,
      status: "accepted",
      active: true,
    });

    if (!partnership) {
      return response.fail(res, "Active partnership not found", 404);
    }

    const crop = await Crop.findById(partnership.crop);
    if (!crop) {
      return response.fail(res, "Crop not found", 404);
    }

    partnership.closingSummary = buildPartnershipSummary(crop, partnership);
    partnership.status = "left";
    partnership.active = false;
    partnership.endedAt = new Date();
    partnership.endedBy = req.farmer.id;
    await partnership.save();

    const partner = await Farmer.findById(req.farmer.id).select("name").lean();

    await notifyFarmer(partnership.owner, {
      title: "Crop partnership ended",
      message: `${partner?.name || "Your partner"} left the partnership for ${crop.name}.`,
      cropId: crop._id,
      partnershipId: partnership._id,
    });

    emitToFarmers([partnership.owner, partnership.partner], "crop:partnership:ended", {
      partnershipId: partnership._id,
      cropId: crop._id,
      reason: "left",
    });
    emitToFarmers([partnership.owner], "crop:updated", { cropId: crop._id });

    return response.success(res, "You left the partnership", 200);
  },
  addExpense: async (req, res) => {
    const { cropId } = req.params;
    const { value, error } = validateAddExpense(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { category, amount, date } = value;

    const crop = await Crop.findOne({ _id: cropId, farmer: req.farmer.id });
    if (!crop) {
      return response.fail(res, "Crop not found", 404);
    }

    const partnership = await getAcceptedPartnership(crop._id);
    const paidBy = value.paidBy || crop.farmer;

    const allowedPayerIds = new Set([String(crop.farmer)]);
    if (partnership) allowedPayerIds.add(String(partnership.partner));

    if (!allowedPayerIds.has(String(paidBy))) {
      return response.fail(res, "Invalid expense payer", 400);
    }

    const shares = partnership
      ? splitAmount(amount, partnership.partnerSharePercent)
      : { ownerShare: amount, partnerShare: 0 };

    crop.expenses.push({
      category,
      amount,
      date,
      paidBy,
      partnership: partnership ? partnership._id : null,
      ownerShare: shares.ownerShare,
      partnerShare: shares.partnerShare,
    });

    await crop.save();
    await emitCropUpdated(crop, "crop:expense:added");

    const detail = await buildCropDetail(crop, "owner", partnership);
    return response.success(res, "Expense added successfully", 200, { crop: detail });
  },
  addSale: async (req, res) => {
    const { cropId } = req.params;
    const { value, error } = validateAddSale(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { buyerName, buyerMobile, buyerShopName, fillPerBagKg, totalBags, ratePer40Kg } = value;

    const crop = await Crop.findOne({ _id: cropId, farmer: req.farmer.id });
    if (!crop) {
      return response.fail(res, "Crop not found", 404);
    }

    const partnership = await getAcceptedPartnership(crop._id);
    const totalWeightKg = fillPerBagKg * totalBags;
    const totalAmount = (totalWeightKg / 40) * ratePer40Kg;
    const shares = partnership
      ? splitAmount(totalAmount, partnership.partnerSharePercent)
      : { ownerShare: totalAmount, partnerShare: 0 };

    crop.sales.push({
      buyerName,
      buyerMobile,
      buyerShopName,
      fillPerBagKg,
      totalBags,
      ratePer40Kg,
      totalWeightKg,
      totalAmount,
      date: new Date(),
      partnership: partnership ? partnership._id : null,
      ownerShare: shares.ownerShare,
      partnerShare: shares.partnerShare,
    });

    await crop.save();
    await emitCropUpdated(crop, "crop:sale:added");

    const detail = await buildCropDetail(crop, "owner", partnership);
    return response.success(res, "Sale recorded successfully", 201, { crop: detail });
  },
  addSalePayment: async (req, res) => {
    const { cropId, saleId } = req.params;
    const { value, error } = validateAddSalePayment(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { date, amount } = value;

    const crop = await Crop.findOne({ _id: cropId, farmer: req.farmer.id });
    if (!crop) {
      return response.fail(res, "Crop not found", 404);
    }

    const sale = crop.sales.id(saleId);
    if (!sale) {
      return response.fail(res, "Sale not found", 404);
    }

    const alreadyPaid = sale.payments.reduce((sum, payment) => sum + payment.amount, 0);
    const remaining = sale.totalAmount - alreadyPaid;

    if (amount > remaining) {
      return response.fail(
        res,
        "Payment amount cannot exceed the amount still owed on this sale",
        400
      );
    }

    const partnership = await getAcceptedPartnership(crop._id);
    const receivedBy = value.receivedBy || crop.farmer;
    const salePartnership = sale.partnership
      ? await CropPartnership.findById(sale.partnership).lean()
      : null;

    const allowedReceiverIds = new Set([String(crop.farmer)]);
    if (salePartnership) {
      allowedReceiverIds.add(String(salePartnership.partner));
    } else if (partnership) {
      allowedReceiverIds.add(String(partnership.partner));
    }

    if (!allowedReceiverIds.has(String(receivedBy))) {
      return response.fail(res, "Invalid payment receiver", 400);
    }

    let paymentPartnership = null;
    let paymentPartnerPercent = 0;

    if (sale.partnership) {
      paymentPartnership = sale.partnership;
      const totalAmount = Number(sale.totalAmount) || 0;

      if (salePartnership) {
        paymentPartnerPercent = salePartnership.partnerSharePercent;
      } else if (totalAmount > 0) {
        paymentPartnerPercent = (Number(sale.partnerShare || 0) / totalAmount) * 100;
      }
    } else if (partnership) {
      paymentPartnership = partnership._id;
      paymentPartnerPercent = partnership.partnerSharePercent;
    }

    const shares = paymentPartnership
      ? splitAmount(amount, paymentPartnerPercent)
      : { ownerShare: amount, partnerShare: 0 };

    sale.payments.push({
      date,
      amount,
      receivedBy,
      partnership: paymentPartnership,
      ownerShare: shares.ownerShare,
      partnerShare: shares.partnerShare,
    });

    await crop.save();
    await emitCropUpdated(crop, "crop:sale-payment:added", { saleId });

    const detail = await buildCropDetail(crop, "owner", partnership);
    return response.success(res, "Payment recorded successfully", 200, { crop: detail });
  },
  updateCrop: async (req, res) => {
    const { cropId } = req.params;
    const { value, error } = validateCreateCrop(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { name, location, budget } = value;

    const crop = await Crop.findOne({ _id: cropId, farmer: req.farmer.id });
    if (!crop) {
      return response.fail(res, "Crop not found", 404);
    }

    crop.name = name;
    crop.location = location;
    crop.budget = budget || 0;
    crop.imageUrl = getCropImageUrl(name);

    await crop.save();

    const partnership = await getAcceptedPartnership(crop._id);
    await emitCropUpdated(crop, "crop:updated");

    const detail = await buildCropDetail(crop, "owner", partnership);
    return response.success(res, "Crop updated successfully", 200, { crop: detail });
  },
  deleteCrop: async (req, res) => {
    const { cropId } = req.params;

    const crop = await Crop.findOne({ _id: cropId, farmer: req.farmer.id });
    if (!crop) {
      return response.fail(res, "Crop not found", 404);
    }

    const partnership = await getAcceptedPartnership(crop._id);

    if (partnership) {
      partnership.closingSummary = buildPartnershipSummary(crop, partnership);
      partnership.status = "removed";
      partnership.active = false;
      partnership.endedAt = new Date();
      partnership.endedBy = req.farmer.id;
      await partnership.save();

      const owner = await Farmer.findById(req.farmer.id).select("name").lean();

      await notifyFarmer(partnership.partner, {
        title: "Crop partnership ended",
        message: `${owner?.name || "The crop owner"} deleted the shared crop ${crop.name}.`,
        cropId: crop._id,
        partnershipId: partnership._id,
      });

      emitToFarmers([partnership.owner, partnership.partner], "crop:partnership:ended", {
        partnershipId: partnership._id,
        cropId: crop._id,
        reason: "crop_deleted",
      });
    }

    const pendingPartnerships = await CropPartnership.find({
      crop: crop._id,
      status: "pending",
      active: true,
    }).lean();

    if (pendingPartnerships.length) {
      await CropPartnership.updateMany(
        { _id: { $in: pendingPartnerships.map(item => item._id) } },
        {
          status: "cancelled",
          active: false,
          endedAt: new Date(),
          endedBy: req.farmer.id,
        }
      );

      for (const item of pendingPartnerships) {
        await notifyFarmer(item.partner, {
          title: "Crop partnership invitation cancelled",
          message: `The partnership invitation for ${crop.name} was cancelled because the crop was deleted.`,
          cropId: crop._id,
          partnershipId: item._id,
        });

        emitToFarmers([item.partner], "crop:partnership:cancelled", {
          partnershipId: item._id,
          cropId: crop._id,
        });
      }
    }

    await crop.deleteOne();

    return response.success(res, "Crop deleted successfully", 200);
  },
};
