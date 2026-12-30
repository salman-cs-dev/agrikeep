const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
    {
        shop: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Shop",
            required: true,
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
            lowercase: true,
            trim: true
        },
        description: {
            type: String,
            trim: true,
            maxlength: 1000,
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
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            default: null
        },
        is_active: {
            type: Boolean,
            default: true
        },
        sort_order: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

const Category = mongoose.model("Category", categorySchema);
module.exports = Category;