const { Router } = require("express");
const { verifyFarmerToken, tryCatchMiddleware } = require("../middlewares");
const productController = require("../controllers/product.controller");

const router = Router();

router.get("/featured", verifyFarmerToken, tryCatchMiddleware(productController.getFeaturedProducts));
router.get("/", verifyFarmerToken, tryCatchMiddleware(productController.getProducts));
router.get("/shops", verifyFarmerToken, tryCatchMiddleware(productController.getShops));
router.get("/shops/:id", verifyFarmerToken, tryCatchMiddleware(productController.getShop));
router.get("/:id", verifyFarmerToken, tryCatchMiddleware(productController.getProduct));

module.exports = router;
