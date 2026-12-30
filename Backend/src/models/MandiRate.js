const mongoose = require("mongoose");

const priceHistorySchema = new mongoose.Schema(
    {
        price: { type: Number, required: true, min: 0 },
        date: { type: Date, required: true }
    },
    { _id: false }
);

const mandiRateSchema = new mongoose.Schema(
    {
        cropId: {
            type: String,
            required: true,
            unique: true,
            enum: [
                "wheat", "cotton", "basmatiRice", "riceIrri", "maize",
                "sugarcane", "potato", "onion", "tomato", "gram",
                "mustard", "sunflower"
            ]
        },
        unit: { type: String, default: "Mund" },
        price: { type: Number, required: true, min: 0 },
        priceHistory: { type: [priceHistorySchema], default: [] }
    },
    { timestamps: true }
);

const MandiRate = mongoose.model("Mandi_Rate", mandiRateSchema);
module.exports = MandiRate;