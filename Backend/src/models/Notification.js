const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        farmerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true,
            index: true
        },
        type: {
            type: String,
            enum: ["SECURITY", "SYSTEM", "EXPENSE_ALERT", "CROP_REMINDER", "CROP_PARTNERSHIP"],
            required: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        message: {
            type: String,
            required: true,
            trim: true
        },
        isRead: {
            type: Boolean,
            default: false
        },
        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        }
    },
    { timestamps: true }
);
const Notification = mongoose.model("Notification", notificationSchema);
module.exports = Notification;