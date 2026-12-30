const Joi = require("joi");
const { CROP_NAMES } = require("../constants");

module.exports = {
  validateCreateCrop: data => {
    const schema = Joi.object({
      name: Joi.string().valid(...CROP_NAMES).required(),
      location: Joi.string().trim().min(1).max(80).required(),
      budget: Joi.number().min(0).default(0),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateAddExpense: data => {
    const schema = Joi.object({
      category: Joi.string().trim().min(1).max(40).required(),
      amount: Joi.number().greater(0).required(),
      date: Joi.date().max("now").required(),
      paidBy: Joi.string().hex().length(24).optional().allow(null, ""),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateAddSale: data => {
    const schema = Joi.object({
      buyerName: Joi.string().trim().min(2).max(60).required(),
      buyerMobile: Joi.string().trim().min(7).max(20).required(),
      buyerShopName: Joi.string().trim().min(2).max(80).required(),
      fillPerBagKg: Joi.number().greater(0).required(),
      totalBags: Joi.number().integer().greater(0).required(),
      ratePer40Kg: Joi.number().greater(0).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateAddSalePayment: data => {
    const schema = Joi.object({
      amount: Joi.number().greater(0).required(),
      date: Joi.date().max("now").required(),
      receivedBy: Joi.string().hex().length(24).optional().allow(null, ""),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateInvitePartner: data => {
    const schema = Joi.object({
      email: Joi.string().trim().lowercase().email().required(),
      partnerSharePercent: Joi.number().min(0.01).max(99.99).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
};
