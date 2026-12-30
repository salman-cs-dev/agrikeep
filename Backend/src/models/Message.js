const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
    {
        ad: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ad",
            required: true
        },
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true
        },
        receiver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true
        },
        message: {
            type: String,
            required: true,
            trim: true
        },
        read: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);


const Message = mongoose.model("Message", messageSchema);
module.exports = Message;
