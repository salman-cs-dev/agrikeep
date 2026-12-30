const Joi = require("joi");

const cycleLengthDaysSchema = Joi.number().integer().min(1).max(365).allow(null);

module.exports = {
  validateCreateHisabType: data => {
    const schema = Joi.object({
      name: Joi.string().trim().min(2).max(60).required(),
      unit: Joi.string().trim().min(1).max(30).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateUpdateHisabType: data => {
    const schema = Joi.object({
      name: Joi.string().trim().min(2).max(60).required(),
      unit: Joi.string().trim().min(1).max(30).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateCreatePerson: data => {
    const schema = Joi.object({
      name: Joi.string().trim().min(2).max(60).required(),
      rate: Joi.number().min(0).required(),
      quantity: Joi.number().min(0).required(),
      date: Joi.date().max("now").required(),
      cycleLengthDays: cycleLengthDaysSchema.optional(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateAddEntry: data => {
    const schema = Joi.object({
      quantity: Joi.number().min(0).required(),
      date: Joi.date().max("now").required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateUpdatePerson: data => {
    const schema = Joi.object({
      name: Joi.string().trim().min(2).max(60).required(),
      rate: Joi.number().min(0).required(),
      cycleLengthDays: cycleLengthDaysSchema.optional(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateAddPayment: data => {
    const schema = Joi.object({
      amount: Joi.number().greater(0).required(),
      date: Joi.date().max("now").required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
};
