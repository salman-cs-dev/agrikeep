const mongoose = require("mongoose");

const cropExpenseSchema = new mongoose.Schema(
    {
        category: {
            type: String,
            required: true,
            trim: true
        },
        amount: {
            type: Number,
            required: true,
            min: 0
        },
        date: {
            type: Date,
            required: true
        },
        paidBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            default: null
        },
        partnership: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CropPartnership",
            default: null
        },
        ownerShare: {
            type: Number,
            default: null,
            min: 0
        },
        partnerShare: {
            type: Number,
            default: null,
            min: 0
        }
    },
    { _id: false }
);

const cropSaleSchema = new mongoose.Schema(
    {
        buyerName: {
            type: String,
            required: true,
            trim: true
        },
        buyerMobile: {
            type: String,
            required: true,
            trim: true
        },
        buyerShopName: {
            type: String,
            required: true,
            trim: true
        },
        fillPerBagKg: {
            type: Number,
            required: true,
            min: 0
        },
        totalBags: {
            type: Number,
            required: true,
            min: 0
        },
        ratePer40Kg: {
            type: Number,
            required: true,
            min: 0
        },
        totalWeightKg: {
            type: Number,
            required: true,
            min: 0
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },
        payments: {
            type: [
                new mongoose.Schema(
                    {
                        date: { type: Date, required: true },
                        amount: { type: Number, required: true, min: 0 },
                        receivedBy: {
                            type: mongoose.Schema.Types.ObjectId,
                            ref: "Farmer",
                            default: null
                        },
                        partnership: {
                            type: mongoose.Schema.Types.ObjectId,
                            ref: "CropPartnership",
                            default: null
                        },
                        ownerShare: {
                            type: Number,
                            default: null,
                            min: 0
                        },
                        partnerShare: {
                            type: Number,
                            default: null,
                            min: 0
                        }
                    },
                    { _id: false }
                )
            ],
            default: []
        },
        date: {
            type: Date,
            required: true
        },
        partnership: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CropPartnership",
            default: null
        },
        ownerShare: {
            type: Number,
            default: null,
            min: 0
        },
        partnerShare: {
            type: Number,
            default: null,
            min: 0
        }
    }
);

const cropSchema = new mongoose.Schema(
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
        imageUrl: {
            type: String,
            default: null
        },
        location: {
            type: String,
            required: true,
            trim: true
        },
        budget: {
            type: Number,
            default: 0,
            min: 0
        },
        expenses: {
            type: [cropExpenseSchema],
            default: []
        },
        sales: {
            type: [cropSaleSchema],
            default: []
        }
    },
    { timestamps: true }
);

const Crop = mongoose.model("Crop", cropSchema);
module.exports = Crop;