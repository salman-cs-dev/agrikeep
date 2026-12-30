const mongoose = require("mongoose");

const farmerSessionSchema = new mongoose.Schema(
    {
        farmerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true,
            index: true
        },
        sessionId: {
            type: String,
            required: true,
            unique: true,
            index: true
        },
        expiresAt: {
            type: Date,
            required: true,
            index: { expireAfterSeconds: 0 }
        }
    },
    { timestamps: true }
);

const FarmerSession = mongoose.model("farmer_sessions", farmerSessionSchema);
module.exports = FarmerSession;
