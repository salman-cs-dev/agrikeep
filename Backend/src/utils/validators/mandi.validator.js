const Joi = require("joi");

module.exports = {
  validateUpdateMandiRate: data => {
    const schema = Joi.object({
      price: Joi.number().min(0).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
};
