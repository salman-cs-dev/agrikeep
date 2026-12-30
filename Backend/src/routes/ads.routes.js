const { Router } = require("express");
const { verifyFarmerToken, uploadMiddleware, tryCatchMiddleware } = require("../middlewares");
const { adsController } = require("../controllers");

const router = Router();

router.post("/", [verifyFarmerToken, uploadMiddleware.single("image")], tryCatchMiddleware(adsController.createAd));
router.post("/pay", verifyFarmerToken, tryCatchMiddleware(adsController.payFee));
router.get("/", verifyFarmerToken, tryCatchMiddleware(adsController.getAds));
router.get("/my", verifyFarmerToken, tryCatchMiddleware(adsController.getMyAds));
router.get("/:id", verifyFarmerToken, tryCatchMiddleware(adsController.getAdDetail));
router.patch("/:id/status", verifyFarmerToken, tryCatchMiddleware(adsController.updateAdStatus));
router.delete("/:id", verifyFarmerToken, tryCatchMiddleware(adsController.deleteAd));

module.exports = router;
