const { MandiRate } = require("../models");
const { response } = require("../utils/helpers");
const { CROP_ICONS } = require("../utils/constants");
const { validateUpdateMandiRate } = require("../utils/validators");
const {
  AMIS_COMMODITIES,
  ALLOWED_CROPS,
  RATE_UNIT,
  getLiveMandiRates,
} = require("../services/amis.service");
const { storeMandiRates } = require("../services/mandiRates.service");

const formatDate = (value) => {
  if (!value) return null;

  return new Date(`${value}T00:00:00+05:00`).toLocaleString("en-GB", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatStoredDate = (value) => {
  if (!value) return null;

  return new Date(value).toLocaleString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStoredLatestUpdate = (rates) =>
  rates.reduce(
    (latest, rate) => (!latest || rate.updatedAt > latest ? rate.updatedAt : latest),
    null
  );

module.exports = {
  getMandiRates: async (req, res) => {
    const storedRates = await MandiRate.find({}).sort({ cropId: 1 }).lean();
    const storedById = new Map(storedRates.map((rate) => [rate.cropId, rate]));

    let live = null;

    try {
      live = await getLiveMandiRates();
    } catch (error) {
      console.log("AMIS live rates unavailable:", error.message);
    }

    if (live) {
      try {
        await storeMandiRates(live.crops);
      } catch (error) {
        console.log("Failed to sync AMIS rates:", error.message);
      }
    }

    const liveById = new Map((live?.crops || []).map((crop) => [crop.id, crop]));

    const crops = ALLOWED_CROPS.map((cropId) => {
      const liveCrop = liveById.get(cropId);
      const storedCrop = storedById.get(cropId);
      const price = liveCrop?.price ?? storedCrop?.price;

      if (price === undefined || price === null) return null;

      return {
        id: cropId,
        icon: CROP_ICONS[cropId] || cropId,
        name: liveCrop?.name || AMIS_COMMODITIES[cropId].name,
        unit: liveCrop?.unit || storedCrop?.unit || RATE_UNIT,
        price,
        min: liveCrop?.min ?? null,
        max: liveCrop?.max ?? null,
        cities: liveCrop?.cities || [],
      };
    }).filter(Boolean);

    const lastUpdated = live?.asOf
      ? formatDate(live.asOf)
      : formatStoredDate(getStoredLatestUpdate(storedRates));

    const data = {
      unit: live?.unit || storedRates[0]?.unit || RATE_UNIT,
      lastUpdated,
      source: live ? live.source : "database",
      cities: live?.cities || [],
      crops,
    };

    return response.success(res, "Mandi rates fetched successfully", 200, data);
  },

  getMandiRate: async (req, res) => {
    const { cropId } = req.params;

    if (!ALLOWED_CROPS.includes(cropId)) {
      return response.fail(res, "Unknown crop", 400);
    }

    let live = null;

    try {
      live = await getLiveMandiRates();
    } catch (error) {
      console.log("AMIS live rates unavailable:", error.message);
    }

    const liveCrop = live?.crops.find((crop) => crop.id === cropId);

    if (liveCrop) {
      return response.success(res, "Mandi rate fetched successfully", 200, {
        source: live.source,
        crop: {
          id: liveCrop.id,
          icon: CROP_ICONS[cropId] || cropId,
          name: liveCrop.name,
          unit: liveCrop.unit,
          price: liveCrop.price,
          min: liveCrop.min,
          max: liveCrop.max,
          lastUpdated: formatDate(liveCrop.lastUpdated),
          cities: liveCrop.cities,
          markets: liveCrop.markets,
        },
      });
    }

    const storedRate = await MandiRate.findOne({ cropId }).lean();

    if (!storedRate) {
      return response.fail(res, "Mandi rate not found", 404);
    }

    return response.success(res, "Mandi rate fetched successfully", 200, {
      source: "database",
      crop: {
        id: storedRate.cropId,
        icon: CROP_ICONS[cropId] || cropId,
        name: AMIS_COMMODITIES[cropId]?.name || cropId,
        unit: storedRate.unit,
        price: storedRate.price,
        lastUpdated: formatStoredDate(storedRate.updatedAt),
        cities: [],
        markets: [],
      },
    });
  },

  updateMandiRate: async (req, res) => {
    const { cropId } = req.params;

    if (!ALLOWED_CROPS.includes(cropId)) {
      return response.fail(res, "Unknown crop", 400);
    }

    const { value, error } = validateUpdateMandiRate(req.body);

    if (error) {
      return response.error(
        error.details.map((detail) => detail.message),
        400
      );
    }

    const { price } = value;

    const rate = await MandiRate.findOneAndUpdate(
      { cropId },
      {
        $set: {
          price,
          unit: RATE_UNIT,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    const data = {
      rate: {
        id: rate.cropId,
        icon: CROP_ICONS[rate.cropId] || rate.cropId,
        price: rate.price,
        unit: rate.unit,
        updatedAt: rate.updatedAt,
      },
    };

    return response.success(res, "Mandi rate updated successfully", 200, data);
  },
};
