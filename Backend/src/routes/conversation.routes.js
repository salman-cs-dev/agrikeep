const { Router } = require("express");
const {
    verifyFarmerToken,
    uploadMiddleware,
    audioUploadMiddleware,
    tryCatchMiddleware
} = require("../middlewares");
const conversationController = require("../controllers/conversation.controller");

const router = Router();

router.use(verifyFarmerToken);

router.get("/", tryCatchMiddleware(conversationController.listConversations));
router.post("/", tryCatchMiddleware(conversationController.startConversation));
router.get("/:conversationId", tryCatchMiddleware(conversationController.getConversation));
router.get("/:conversationId/messages", tryCatchMiddleware(conversationController.getMessages));
router.post("/:conversationId/messages", tryCatchMiddleware(conversationController.sendMessage));
router.post(
    "/:conversationId/messages/audio",
    audioUploadMiddleware.single("audio"),
    tryCatchMiddleware(conversationController.sendAudioMessage)
);
router.post(
    "/:conversationId/messages/image",
    uploadMiddleware.single("image"),
    tryCatchMiddleware(conversationController.sendImageMessage)
);
router.patch("/:conversationId/read", tryCatchMiddleware(conversationController.markRead));
router.patch("/:id/archive", tryCatchMiddleware(conversationController.archiveConversation));
router.patch("/:id/unarchive", tryCatchMiddleware(conversationController.unarchiveConversation));

module.exports = router;
