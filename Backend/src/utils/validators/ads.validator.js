const Joi = require("joi");

module.exports = {
  validateCreateAd: data => {
    const schema = Joi.object({
      type: Joi.string().valid("animal", "tractor", "equipment", "other").required(),
      name: Joi.string().trim().min(1).max(100).required(),
      specs: Joi.string().trim().max(1000).optional().allow(""),
      price: Joi.number().min(0).max(100000000).required(),
      durationDays: Joi.number().integer().min(1).max(30).required(),
      paymentConfirmed: Joi.boolean().valid(true).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validatePayFee: data => {
    const schema = Joi.object({
      adId: Joi.string().hex().length(24).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateUpdateAdStatus: data => {
    const schema = Joi.object({
      status: Joi.string().valid("active", "sold", "expired").required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
};
