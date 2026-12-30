const mongoose = require("mongoose");

const animalExpenseSchema = new mongoose.Schema(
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
        }
    },
    { _id: false }
);

const animalSchema = new mongoose.Schema(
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
        type: {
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
        breedingDate: {
            type: Date,
            default: null
        },
        expenses: {
            type: [animalExpenseSchema],
            default: []
        }
    },
    { timestamps: true }
);

const Animal = mongoose.model("Animal", animalSchema);
module.exports = Animal;