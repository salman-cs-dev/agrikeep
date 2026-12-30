const { Router } = require("express");
const { verifyFarmerToken, uploadMiddleware, tryCatchMiddleware} = require("../middlewares");
const { animalController } = require("../controllers");

const router = Router();

router.get("/", verifyFarmerToken, tryCatchMiddleware(animalController.getAnimals));
router.post("/add", [verifyFarmerToken, uploadMiddleware.single("image")], tryCatchMiddleware(animalController.createAnimal));
router.get("/:animalId", verifyFarmerToken, tryCatchMiddleware(animalController.getAnimalDetail));
router.put("/:animalId", [verifyFarmerToken, uploadMiddleware.single("image")], tryCatchMiddleware(animalController.updateAnimal));
router.delete("/:animalId", verifyFarmerToken, tryCatchMiddleware(animalController.deleteAnimal));
router.post("/:animalId/breeding-date", verifyFarmerToken, tryCatchMiddleware(animalController.setBreedingDate));
router.delete("/:animalId/breeding-date", verifyFarmerToken, tryCatchMiddleware(animalController.clearBreedingDate));
router.post("/:animalId/expenses", verifyFarmerToken, tryCatchMiddleware(animalController.addExpense));

module.exports = router;
