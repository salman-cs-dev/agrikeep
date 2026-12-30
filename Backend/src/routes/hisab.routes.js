const { Router } = require("express");
const { verifyFarmerToken, tryCatchMiddleware } = require("../middlewares");
const { hisabController } = require("../controllers");

const router = Router();

router.get("/types", verifyFarmerToken, tryCatchMiddleware(hisabController.getHisabTypes));
router.post("/types", verifyFarmerToken, tryCatchMiddleware(hisabController.createHisabType));
router.put("/types/:typeId", verifyFarmerToken, tryCatchMiddleware(hisabController.updateHisabType));
router.delete("/types/:typeId", verifyFarmerToken, tryCatchMiddleware(hisabController.deleteHisabType));
router.get("/types/:typeId/people", verifyFarmerToken, tryCatchMiddleware(hisabController.getPeopleByType));
router.post("/types/:typeId/people", verifyFarmerToken, tryCatchMiddleware(hisabController.createPerson));
router.get("/people/:personId", verifyFarmerToken, tryCatchMiddleware(hisabController.getPersonDetail));
router.put("/people/:personId", verifyFarmerToken, tryCatchMiddleware(hisabController.updatePerson));
router.delete("/people/:personId", verifyFarmerToken, tryCatchMiddleware(hisabController.deletePerson));
router.post("/people/:personId/entries", verifyFarmerToken, tryCatchMiddleware(hisabController.addEntry));
router.post("/people/:personId/payments", verifyFarmerToken, tryCatchMiddleware(hisabController.addPayment));
router.post("/people/:personId/cycles/:cycleId/payments", verifyFarmerToken, tryCatchMiddleware(hisabController.addCycleDebtPayment));
router.post("/people/:personId/settle", verifyFarmerToken, tryCatchMiddleware(hisabController.settlePerson));

module.exports = router;
