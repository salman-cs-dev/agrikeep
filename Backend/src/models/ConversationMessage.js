const mongoose = require("mongoose");

const conversationMessageSchema = new mongoose.Schema(
    {
        conversation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Conversation",
            required: true
        },
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true
        },
        type: {
            type: String,
            enum: ["text", "image", "audio"],
            default: "text"
        },
        text: {
            type: String,
            trim: true,
            default: ""
        },
        mediaUrls: {
            type: [String],
            default: []
        },
        duration: {
            type: String,
            default: null
        },
        replyTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ConversationMessage",
            default: null
        },
        status: {
            type: String,
            enum: ["sent", "delivered", "read"],
            default: "sent"
        },
        edited: {
            type: Boolean,
            default: false
        },
        pinned: {
            type: Boolean,
            default: false
        },
        starredBy: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Farmer"
            }
        ],
        deletedForEveryone: {
            type: Boolean,
            default: false
        },
        deletedFor: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Farmer"
            }
        ]
    },
    { timestamps: true }
);


const ConversationMessage = mongoose.model("ConversationMessage", conversationMessageSchema);
module.exports = ConversationMessage;
