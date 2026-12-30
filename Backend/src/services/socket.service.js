const { Server } = require("socket.io");
const { sessionMiddleware } = require("../config");
const { Conversation, ConversationMessage } = require("../models");

let io = null;

const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: (origin, callback) => callback(null, true),
            credentials: true
        },
        transports: ["websocket", "polling"]
    });

    io.engine.use(sessionMiddleware);

    io.use((socket, next) => {
        const session = socket.request.session;
        if (!session?.farmer?.id) {
            return next(new Error("Authentication required"));
        }

        socket.userId = String(session.farmer.id);
        next();
    });

    io.on("connection", (socket) => {
        socket.join(socket.userId);

        socket.on("join_conversation", (data) => {
            const { conversationId } = data || {};
            if (conversationId) {
                socket.join(`conversation:${conversationId}`);
            }
        });

        socket.on("conversation:typing", (data) => {
            const { conversationId, typing } = data || {};
            if (conversationId) {
                socket.to(`conversation:${conversationId}`).emit("conversation:typing", {
                    conversationId,
                    userId: socket.userId,
                    typing: Boolean(typing)
                });
            }
        });

        socket.on("conversation:send_message", async (data, callback) => {
            try {
                const { conversationId, text, type = "text", mediaUrls, duration, replyTo } = data || {};

                const messageType = ["text", "image", "audio"].includes(type) ? type : "text";
                const hasMedia = Array.isArray(mediaUrls) && mediaUrls.length > 0;

                if (!conversationId || (messageType === "text" && !String(text || "").trim()) || (messageType !== "text" && !hasMedia)) {
                    if (callback) callback({ success: false, message: "conversationId and valid message content are required" });
                    return;
                }

                const conversation = await Conversation.findById(conversationId);
                if (!conversation || !conversation.participants.some((p) => p.toString() === socket.userId)) {
                    if (callback) callback({ success: false, message: "You are not part of this conversation" });
                    return;
                }

                const message = await ConversationMessage.create({
                    conversation: conversationId,
                    sender: socket.userId,
                    type: messageType,
                    text: String(text || "").trim(),
                    mediaUrls: hasMedia ? mediaUrls : [],
                    duration: duration ?? null,
                    replyTo: replyTo || null,
                    status: "sent"
                });

                await Conversation.findByIdAndUpdate(conversationId, { lastMessage: message._id });

                await message.populate({ path: "sender", select: "name profile_image" });

                const dto = {
                    id: message._id,
                    conversationId: message.conversation,
                    senderId: message.sender._id,
                    sender: {
                        id: message.sender._id,
                        name: message.sender.name,
                        profile_image: message.sender.profile_image
                    },
                    type: message.type,
                    text: message.text,
                    mediaUrls: message.mediaUrls,
                    duration: message.duration,
                    status: message.status,
                    createdAt: message.createdAt
                };

                io.to(`conversation:${conversationId}`).emit("message:new", { message: dto });

                if (callback) callback({ success: true, message: dto });
            } catch (error) {
                console.error("Socket conversation:send_message error:", error);
                if (callback) callback({ success: false, message: "Server Error" });
            }
        });

        socket.on("disconnect", () => {
            socket.leave(socket.userId);
        });
    });

    return io;
};

const getIO = () => {
    return io;
};

module.exports = { initSocket, getIO };
