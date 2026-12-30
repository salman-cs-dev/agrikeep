const { Router } = require("express");
const { verifyFarmerToken, tryCatchMiddleware } = require("../middlewares");
const { cartController } = require("../controllers");

const router = Router();

router.get("/", verifyFarmerToken, tryCatchMiddleware(cartController.getCart));
router.post("/items", verifyFarmerToken, tryCatchMiddleware(cartController.addItem));
router.put("/items/:productId", verifyFarmerToken, tryCatchMiddleware(cartController.updateItem));
router.delete("/items/:productId", verifyFarmerToken, tryCatchMiddleware(cartController.removeItem));
router.delete("/", verifyFarmerToken, tryCatchMiddleware(cartController.clearCart));
router.post("/checkout", verifyFarmerToken, tryCatchMiddleware(cartController.checkout));

module.exports = router;
