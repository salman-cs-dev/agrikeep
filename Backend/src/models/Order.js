const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        original_price: {
            type: Number,
            required: true,
            min: 0
        },
        discount: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        subtotal: {
            type: Number,
            required: true,
            min: 0
        }
    },
    { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
    {
        status: {
            type: String,
            required: true
        },
        note: {
            type: String,
            default: ""
        },
        changed_at: {
            type: Date,
            default: Date.now
        }
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        order_number: {
            type: String,
            required: true,
            unique: true,
            index: true
        },
        shop: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Shop",
            required: true,
            index: true
        },
        farmer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            default: null,
            index: true
        },
        channel: {
            type: String,
            enum: ["online", "pos"],
            default: "online",
            index: true
        },
        customer: {
            name: { type: String, trim: true, default: "" },
            phone: { type: String, trim: true, default: "" },
            address: { type: String, trim: true, default: "" }
        },
        items: {
            type: [orderItemSchema],
            default: []
        },
        items_total: {
            type: Number,
            min: 0,
            default: 0
        },
        discount_total: {
            type: Number,
            min: 0,
            default: 0
        },
        total_amount: {
            type: Number,
            min: 0,
            default: 0
        },
        status: {
            type: String,
            enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"],
            default: "pending",
            index: true
        },
        payment_method: {
            type: String,
            enum: ["cod", "cash"],
            default: "cod"
        },
        payment_status: {
            type: String,
            enum: ["pending", "paid"],
            default: "pending"
        },
        stock_restored: {
            type: Boolean,
            default: false
        },
        notes: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },
        status_history: {
            type: [statusHistorySchema],
            default: []
        },
        delivered_at: {
            type: Date,
            default: null
        },
        cancelled_at: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

orderSchema.index({ shop: 1, createdAt: -1 });
orderSchema.index({ farmer: 1, createdAt: -1 });

const Order = mongoose.model("Order", orderSchema);
module.exports = Order;
