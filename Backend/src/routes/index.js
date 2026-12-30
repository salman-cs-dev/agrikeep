const { Router } = require("express");
const authRoutes = require("./auth.routes");
const conversationRoutes = require("./conversation.routes");
const userRoutes = require("./user.routes");
const cropsRoutes = require("./crops.routes");
const animalsRoutes = require("./animals.routes");
const hisabRoutes = require("./hisab.routes");
const mandiRoutes = require("./mandi.routes");
const weatherRoutes = require("./weather.routes");
const feedbackRoutes = require("./feedback.routes");
const notificationRoutes = require("./notification.routes");
const productRoutes = require("./product.routes");
const cartRoutes = require("./cart.routes");
const orderRoutes = require("./order.routes");
const adsRoutes = require("./ads.routes");

const router = Router();

router.use("/", userRoutes);
router.use("/conversations", conversationRoutes);
router.use("/auth", authRoutes);
router.use("/crops", cropsRoutes);
router.use("/animals", animalsRoutes);
router.use("/hisab", hisabRoutes);
router.use("/mandi", mandiRoutes);
router.use("/weather", weatherRoutes);
router.use("/feedback", feedbackRoutes);
router.use("/notifications", notificationRoutes);
router.use("/products", productRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/ads", adsRoutes);

module.exports = router;
