const { MandiRate } = require("../models");
const { RATE_UNIT } = require("./amis.service");

const storeMandiRates = async (crops = []) => {
  if (!crops.length) return 0;

  await MandiRate.bulkWrite(
    crops.map((crop) => ({
      updateOne: {
        filter: { cropId: crop.id },
        update: {
          $set: {
            price: crop.price,
            unit: crop.unit || RATE_UNIT,
          },
        },
        upsert: true,
      },
    }))
  );

  return crops.length;
};

module.exports = {
  storeMandiRates,
};
