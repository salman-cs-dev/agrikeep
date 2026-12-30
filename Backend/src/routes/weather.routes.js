const { Router } = require("express");
const { verifyFarmerToken, tryCatchMiddleware } = require("../middlewares");
const { weatherController } = require("../controllers");

const router = Router();

router.get("/today", verifyFarmerToken, tryCatchMiddleware(weatherController.getTodayWeather));

module.exports = router;
