const { Router } = require("express");
const { verifyFarmerToken, uploadMiddleware, tryCatchMiddleware} = require("../middlewares");
const { feedbackController } = require("../controllers");

const router = Router();

router.post("/send", [verifyFarmerToken, uploadMiddleware.single("image")], tryCatchMiddleware(feedbackController.submitFeedback));

module.exports = router;
