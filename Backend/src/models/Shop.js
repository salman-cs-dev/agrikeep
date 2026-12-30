const mongoose = require("mongoose");

const openingHoursSchema = new mongoose.Schema({
    open: { type: String, default: null },
    close: { type: String, default: null }
}, { _id: false });

const shopSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ShopOwner",
            required: true,
            unique: true,
            index: true
        },
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },
        slug: {
            type: String,
            unique: true,
            sparse: true,
            lowercase: true,
            trim: true
        },
        city: {
            type: String,
            required: true,
            trim: true
        },
        location: {
            type: String,
            trim: true,
            default: ""
        },
        address: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },
        phone: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: ""
        },
        description: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },
        logo: {
            type: String,
            default: null
        },
        logo_public_id: {
            type: String,
            default: null
        },
        opening_hours: {
            type: Map,
            of: openingHoursSchema,
            default: {}
        },
        is_active: {
            type: Boolean,
            default: true
        },
        is_verified: {
            type: Boolean,
            default: false
        },
        settings: {
            currency: { type: String, default: "PKR" },
            tax_rate: { type: Number, default: 0 },
            low_stock_threshold: { type: Number, default: 10 }
        }
    },
    { timestamps: true }
);

shopSchema.index({
    name: "text",
    description: "text",
    city: "text",
    location: "text"
});

const Shop = mongoose.model("Shop", shopSchema);
module.exports = Shop;
