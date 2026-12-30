const { Router } = require("express");
const { verifyFarmerToken, tryCatchMiddleware } = require("../middlewares");
const { cropsController } = require("../controllers");


const router = Router();

router.get("/", verifyFarmerToken, tryCatchMiddleware(cropsController.getCrops));
router.post("/add", verifyFarmerToken, tryCatchMiddleware(cropsController.createCrop));
router.get("/partnership/search", verifyFarmerToken, tryCatchMiddleware(cropsController.searchPartner));
router.get("/partnership/requests", verifyFarmerToken, tryCatchMiddleware(cropsController.getPartnershipRequests));
router.post("/partnership/requests/:id/accept", verifyFarmerToken, tryCatchMiddleware(cropsController.acceptPartnership));
router.post("/partnership/requests/:id/reject", verifyFarmerToken, tryCatchMiddleware(cropsController.rejectPartnership));
router.delete("/partnership/requests/:id", verifyFarmerToken, tryCatchMiddleware(cropsController.cancelPartnershipRequest));
router.post("/:cropId/partnership/invite", verifyFarmerToken, tryCatchMiddleware(cropsController.invitePartner));
router.delete("/:cropId/partnership", verifyFarmerToken, tryCatchMiddleware(cropsController.removePartner));
router.post("/:cropId/partnership/leave", verifyFarmerToken, tryCatchMiddleware(cropsController.leavePartnership));
router.get("/:cropId", verifyFarmerToken, tryCatchMiddleware(cropsController.getCropDetail));
router.put("/:cropId", verifyFarmerToken, tryCatchMiddleware(cropsController.updateCrop));
router.delete("/:cropId", verifyFarmerToken, tryCatchMiddleware(cropsController.deleteCrop));
router.post("/:cropId/expenses", verifyFarmerToken, tryCatchMiddleware(cropsController.addExpense));
router.post("/:cropId/sales", verifyFarmerToken, tryCatchMiddleware(cropsController.addSale));
router.post("/:cropId/sales/:saleId/payments", verifyFarmerToken, tryCatchMiddleware(cropsController.addSalePayment));

module.exports = router;
