const mongoose = require("mongoose");

const hisabTypeSchema = new mongoose.Schema(
    {
        farmer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        icon: {
            type: String,
            default: null
        },
        unit: {
            type: String,
            required: true,
            trim: true
        }
    },
    { timestamps: true }
);

const HisabType = mongoose.model("HisabType", hisabTypeSchema);
module.exports = HisabType;