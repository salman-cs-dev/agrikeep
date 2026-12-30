const { Router } = require("express");
const { verifyFarmerToken, tryCatchMiddleware } = require("../middlewares");
const notificationController = require("../controllers/notification.controller");

const router = Router();

router.get("/", verifyFarmerToken, tryCatchMiddleware(notificationController.getNotifications));
router.patch("/:id/read", verifyFarmerToken, tryCatchMiddleware(notificationController.markAsRead));
router.patch("/read-all", verifyFarmerToken, tryCatchMiddleware(notificationController.markAllAsRead));
router.delete("/:id", verifyFarmerToken, tryCatchMiddleware(notificationController.deleteNotification));

module.exports = router;
