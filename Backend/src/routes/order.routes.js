const { Router } = require("express");
const { verifyFarmerToken, tryCatchMiddleware } = require("../middlewares");
const { orderController } = require("../controllers");

const router = Router();

router.get("/", verifyFarmerToken, tryCatchMiddleware(orderController.getOrders));
router.get("/:id", verifyFarmerToken, tryCatchMiddleware(orderController.getOrder));
router.patch("/:id/cancel", verifyFarmerToken, tryCatchMiddleware(orderController.cancelOrder));

module.exports = router;
