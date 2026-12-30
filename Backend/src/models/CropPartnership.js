const mongoose = require("mongoose");

const cropPartnershipSchema = new mongoose.Schema(
    {
        crop: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Crop",
            required: true,
            index: true
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true,
            index: true
        },
        partner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true,
            index: true
        },
        partnerSharePercent: {
            type: Number,
            required: true,
            min: 0.01,
            max: 99.99
        },
        ownerSharePercent: {
            type: Number,
            required: true,
            min: 0.01,
            max: 99.99
        },
        status: {
            type: String,
            enum: ["pending", "accepted", "rejected", "cancelled", "removed", "left"],
            default: "pending",
            required: true
        },
        active: {
            type: Boolean,
            default: true,
            required: true
        },
        invitedAt: {
            type: Date,
            default: Date.now
        },
        respondedAt: {
            type: Date,
            default: null
        },
        endedAt: {
            type: Date,
            default: null
        },
        endedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            default: null
        },
        closingSummary: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        }
    },
    { timestamps: true }
);

cropPartnershipSchema.index(
    { crop: 1 },
    { unique: true, partialFilterExpression: { active: true } }
);

cropPartnershipSchema.index({ partner: 1, status: 1, active: 1 });

const CropPartnership = mongoose.model("CropPartnership", cropPartnershipSchema);
module.exports = CropPartnership;
