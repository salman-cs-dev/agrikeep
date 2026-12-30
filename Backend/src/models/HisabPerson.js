const mongoose = require("mongoose");

const hisabEntrySchema = new mongoose.Schema(
    {
        date: {
            type: Date,
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 0
        }
    },
    { _id: false }
);

const hisabPaymentSchema = new mongoose.Schema(
    {
        date: {
            type: Date,
            required: true
        },
        amount: {
            type: Number,
            required: true,
            min: 0
        }
    },
    { _id: false }
);

const hisabCycleSchema = new mongoose.Schema(
    {
        startDate: {
            type: Date,
            required: true
        },
        endDate: {
            type: Date,
            required: true
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },
        paidDuringCycle: {
            type: Number,
            required: true,
            min: 0
        },
        pendingAmount: {
            type: Number,
            required: true,
            min: 0
        },
        debtPayments: {
            type: [hisabPaymentSchema],
            default: []
        }
    },
    { timestamps: true }
);

const hisabPersonSchema = new mongoose.Schema(
    {
        farmer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true
        },
        type: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "HisabType",
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        rate: {
            type: Number,
            required: true,
            min: 0
        },
        entries: {
            type: [hisabEntrySchema],
            default: []
        },
        payments: {
            type: [hisabPaymentSchema],
            default: []
        },
        cycleLengthDays: {
            type: Number,
            default: null
        },
        cycleStartDate: {
            type: Date,
            default: null
        },
        previousCycles: {
            type: [hisabCycleSchema],
            default: []
        }
    },
    { timestamps: true }
);

const HisabPerson = mongoose.model("HisabPerson", hisabPersonSchema);
module.exports = HisabPerson;