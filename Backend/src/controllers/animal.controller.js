const mongoose = require("mongoose");
const { Animal } = require("../models");
const { response } = require("../utils/helpers");
const {
  validateCreateAnimal,
  validateSetBreedingDate,
  validateAddExpense,
} = require("../utils/validators");

const GESTATION_DAYS = {
  cow: 283,
  buffalo: 310,
  goat: 150,
  sheep: 147,
  horse: 340,
  donkey: 365,
  hen: 21,
};

const getExpectedDeliveryDate = animal => {
  const gestationDays = GESTATION_DAYS[animal.type];

  if (!animal.breedingDate || !gestationDays) return null;

  const expectedDate = new Date(animal.breedingDate);
  expectedDate.setDate(expectedDate.getDate() + gestationDays);
  return expectedDate;
};

const getExpenseBreakdown = expenses => {
  const breakdownMap = new Map();

  expenses.forEach(expense => {
    breakdownMap.set(expense.category, (breakdownMap.get(expense.category) || 0) + expense.amount);
  });

  return Array.from(breakdownMap, ([label, amount]) => ({ label, amount }));
};

const buildAnimalView = animal => {
  const data = typeof animal.toObject === "function" ? animal.toObject() : animal;
  const expenses = data.expenses || [];
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const addedDaysAgo = Math.max(
    0,
    Math.floor((Date.now() - new Date(data.createdAt).getTime()) / (1000 * 60 * 60 * 24))
  );

  return {
    ...data,
    icon: data.icon || data.type,
    expectedDeliveryDate: getExpectedDeliveryDate(data),
    totalExpenses,
    expenseBreakdown: getExpenseBreakdown(expenses),
    addedDaysAgo,
  };
};

module.exports = {
  getAnimals: async (req, res) => {

    const farmer = req.farmer.id;

    const animals = await Animal.find({ farmer });

    return response.success(res, "Animals fetched successfully", 200, {
      animals: animals.map(buildAnimalView),
    });
  },
  createAnimal: async (req, res) => {
    const { value, error } = validateCreateAnimal(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { name, type } = value;

    const animal = await Animal.create({
      farmer : req.farmer.id,
      name,
      type,
    });

    return response.success(res, "Animal added successfully", 201, { animal: buildAnimalView(animal) });
  },
  getAnimalDetail: async (req, res) => {
    const { animalId } = req.params;

    if (!animalId || animalId === "undefined" || !mongoose.Types.ObjectId.isValid(animalId)) {
      return response.fail(res, "Valid animal id is required", 400);
    }

    const animal = await Animal.findOne({ _id: animalId, farmer: req.farmer.id });

    if (!animal) {
      return response.fail(res, "Animal not found", 404);
    }

    return response.success(res, "Animal fetched successfully", 200, {
      animal: buildAnimalView(animal),
    });
  },
  updateAnimal: async (req, res) => {
    const { animalId } = req.params;
    const { value, error } = validateCreateAnimal(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { name, type } = value;

    const animal = await Animal.findOneAndUpdate(
      { _id: animalId, farmer: req.farmer.id },
      { name, type },
      { new: true, runValidators: true }
    );

    if (!animal) {
      return response.fail(res, "Animal not found", 404);
    }

    return response.success(res, "Animal updated successfully", 200, {
      animal: buildAnimalView(animal),
    });
  },
  deleteAnimal: async (req, res) => {
    const { animalId } = req.params;
    const animal = await Animal.findOneAndDelete({
      _id: animalId,
      farmer: req.farmer.id,
    });

    if (!animal) {
      return response.fail(res, "Animal not found", 404);
    }

    return response.success(res, "Animal deleted successfully", 200);
  },
  setBreedingDate: async (req, res) => {
    const { animalId } = req.params;

    const { value, error } = validateSetBreedingDate(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { date } = value;

    const animal = await Animal.findOneAndUpdate(
      { _id: animalId, farmer: req.farmer.id },
      { breedingDate: date },
      { new: true, runValidators: true }
    );

    if (!animal) {
      return response.fail(res, "Animal not found", 404);
    }

    return response.success(res, "Breeding date saved successfully", 200, {
      animal: buildAnimalView(animal),
    });
  },
  clearBreedingDate: async (req, res) => {
    const { animalId } = req.params;

    const animal = await Animal.findOneAndUpdate(
      { _id: animalId, farmer: req.farmer.id },
      { breedingDate: null },
      { new: true, runValidators: true }
    );

    if (!animal) {
      return response.fail(res, "Animal not found", 404);
    }

    return response.success(res, "Breeding date cleared successfully", 200, {
      animal: buildAnimalView(animal),
    });
  },
  addExpense: async (req, res) => {
    const { animalId } = req.params;
    const { value, error } = validateAddExpense(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { category, amount, date } = value;

    const animal = await Animal.findOneAndUpdate(
      { _id: animalId, farmer: req.farmer.id },
      { $push: { expenses: { category, amount, date } } },
      { new: true, runValidators: true }
    );

    if (!animal) {
      return response.fail(res, "Animal not found", 404);
    }

    return response.success(res, "Expense added successfully", 200, {
      animal: buildAnimalView(animal),
    });
  },
}