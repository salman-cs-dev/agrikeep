const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true
        },
        password: {
            type: String,
            required: function () {
                return !this.googleId;
            }
        },
        googleId: {
            type: String,
            unique: true,
            sparse: true
        },
        phone: {
            type: String,
            trim: true,
            default: null
        },
        profile_image: {
            type: String,
            default: null
        },
        profile_image_public_id: {
            type: String,
            default: null
        },
        location: {
            label: { type: String, default: null }
        },
        is_verified: {
            type: Boolean,
            default: false
        },
        verification_otp: {
            type: String,
            default: null
        },
        verification_otp_expiry: {
            type: Date,
            default: null
        },
        reset_otp: {
            type: String,
            default: null
        },
        reset_otp_expiry: {
            type: Date,
            default: null
        },
        lastLoginAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

const Farmer = mongoose.model("Farmer", userSchema);
module.exports = Farmer;