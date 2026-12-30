const Joi = require("joi");
const { ANIMAL_TYPES } = require("../constants");

module.exports = {
  validateCreateAnimal: data => {
    const schema = Joi.object({
      name: Joi.string().trim().min(2).max(60).required(),
      type: Joi.string().valid(...ANIMAL_TYPES).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateSetBreedingDate: data => {
    const schema = Joi.object({
      date: Joi.date().max("now").required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateAddExpense: data => {
    const schema = Joi.object({
      category: Joi.string().trim().min(1).max(60).required(),
      amount: Joi.number().greater(0).required(),
      date: Joi.date().max("now").required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
};
