const mongoose = require("mongoose");

const productImageSchema = new mongoose.Schema({
    url: { type: String, required: true },
    public_id: { type: String, default: null },
    is_primary: { type: Boolean, default: false }
}, { _id: false });

const productSchema = new mongoose.Schema(
    {
        shop: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Shop",
            required: true,
            index: true
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true,
            index: true
        },
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },
        slug: {
            type: String,
            unique: true,
            sparse: true,
            lowercase: true,
            trim: true
        },
        description: {
            type: String,
            trim: true,
            maxlength: 5000,
            default: ""
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        compare_at_price: {
            type: Number,
            min: 0,
            default: null
        },
        discount: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },
        best_for_crops: {
            type: [String],
            default: []
        },
        sku: {
            type: String,
            trim: true,
            maxlength: 50,
            default: null
        },
        stock: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },
        images: {
            type: [productImageSchema],
            default: []
        },
        is_active: {
            type: Boolean,
            default: true
        },
        is_featured: {
            type: Boolean,
            default: false
        },
        tags: {
            type: [String],
            default: []
        },
        weight: {
            type: Number,
            min: 0,
            default: null
        },
        dimensions: {
            length: { type: Number, default: null },
            width: { type: Number, default: null },
            height: { type: Number, default: null }
        }
    },
    { timestamps: true }
);

productSchema.index({
    name: "text",
    description: "text",
    tags: "text",
    best_for_crops: "text"
});

const Product = mongoose.model("Product", productSchema);
module.exports = Product;
