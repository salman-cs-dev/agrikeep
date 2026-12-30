const mongoose = require("mongoose");

const adSchema = new mongoose.Schema(
    {
        farmer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true
        },
        type: {
            type: String,
            enum: ["animal", "tractor", "equipment", "other"],
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        specs: {
            type: String,
            trim: true,
            default: ""
        },
        image: {
            type: String,
            default: null
        },
        image_public_id: {
            type: String,
            default: null
        },
        location: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            min: 0,
            default: null
        },
        fee: {
            type: Number,
            default: 100
        },
        durationDays: {
            type: Number,
            min: 1,
            max: 30,
            default: null
        },
        expiresAt: {
            type: Date,
            default: null,
            index: true
        },
        feePaid: {
            type: Boolean,
            default: false
        },
        status: {
            type: String,
            enum: ["pending_payment", "active", "sold", "expired"],
            default: "pending_payment"
        }
    },
    { timestamps: true }
);

const Farmer_Ad = mongoose.model("Farmer_ad", adSchema);
module.exports = Farmer_Ad;
