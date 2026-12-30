const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
    {
        participants: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Farmer",
                required: true
            }
        ],
        ad: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer_ad",
            default: null
        },
        lastMessage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ConversationMessage",
            default: null
        },
        archivedBy: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Farmer"
            }
        ]
    },
    { timestamps: true }
);

conversationSchema.index({ participants: 1, ad: 1 });

const Conversation = mongoose.model("Conversation", conversationSchema);
module.exports = Conversation;
