const { Router } = require("express");
const { verifyFarmerToken, uploadMiddleware, tryCatchMiddleware } = require("../middlewares");
const { userController } = require("../controllers");

const router = Router();

router.get("/profile", verifyFarmerToken, tryCatchMiddleware(userController.getProfile));
router.put("/profile", [verifyFarmerToken, uploadMiddleware.single("image")], tryCatchMiddleware(userController.updateProfile));
router.put("/profile/change-password", verifyFarmerToken, tryCatchMiddleware(userController.changePassword));
router.put("/profile/location", verifyFarmerToken, tryCatchMiddleware(userController.updateLocation));

module.exports = router;
