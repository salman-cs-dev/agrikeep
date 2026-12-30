const { Router } = require("express");
const { verifyFarmerToken, tryCatchMiddleware } = require("../middlewares");
const { mandiController } = require("../controllers");

const router = Router();

router.get("/rates", verifyFarmerToken, tryCatchMiddleware(mandiController.getMandiRates));
router.get("/rates/:cropId", verifyFarmerToken, tryCatchMiddleware(mandiController.getMandiRate));
router.put("/secretsb32/rates/:cropId", verifyFarmerToken, tryCatchMiddleware(mandiController.updateMandiRate));

module.exports = router;
