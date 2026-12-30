const { Router } = require("express");
const { verifyFarmerToken, tryCatchMiddleware } = require("../middlewares");
const { authController } = require("../controllers");

const router = Router();

router.post("/register", tryCatchMiddleware(authController.register));
router.post("/verify-otp", tryCatchMiddleware(authController.verifyOTP));
router.post("/login", tryCatchMiddleware(authController.login));
router.post("/google", tryCatchMiddleware(authController.googleAuth));
router.post("/forgot-password", tryCatchMiddleware(authController.forgotPassword));
router.post("/verify-password-reset-otp", tryCatchMiddleware(authController.verifyPasswordResetOTP));
router.post("/reset-password", tryCatchMiddleware(authController.resetPassword));
router.post("/logout", verifyFarmerToken, tryCatchMiddleware(authController.logout));
router.get("/me", verifyFarmerToken, tryCatchMiddleware(authController.getMe));

module.exports = router;
