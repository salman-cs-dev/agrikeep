const Joi = require("joi");

const MAX_DESCRIPTION_WORDS = 500;

module.exports = {
  validateFeedback: data => {
    const schema = Joi.object({
      name: Joi.string().trim().min(3).max(50).required(),
      phone: Joi.string()
        .trim()
        .pattern(/^03[0-9]{9}$/)
        .required()
        .messages({
          "string.pattern.base": "phone must be a valid phone number (e.g. 03XXXXXXXXX)",
        }),
      email: Joi.string().trim().lowercase().email({ tlds: false }).required(),
      subject: Joi.string().trim().min(3).max(150).required(),
      description: Joi.string()
        .trim()
        .min(1)
        .required()
        .custom((value, helpers) => {
          const words = value.trim().split(/\s+/).filter(Boolean).length;
          if (words > MAX_DESCRIPTION_WORDS) {
            return helpers.error("description.maxWords");
          }
          return value;
        })
        .messages({
          "description.maxWords": `description must not exceed ${MAX_DESCRIPTION_WORDS} words`,
        }),
    });

    return schema.validate(data, { abortEarly: false });
  },
};
