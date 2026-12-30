const Joi = require("joi");

module.exports = {
  validateUpdateProfile: data => {
    const schema = Joi.object({
      name: Joi.string().trim().min(3).max(50).required(),
      phone: Joi.string()
        .trim()
        .pattern(/^03[0-9]{9}$/)
        .required()
        .messages({
          "string.pattern.base": "phone must be a valid phone number (e.g. 03XXXXXXXXX)",
        }),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateChangePassword: data => {
    const schema = Joi.object({
      currentPassword: Joi.string().required(),
      newPassword: Joi.string().min(8).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateUpdateLocation: data => {
    const schema = Joi.object({
      label: Joi.string().trim().min(2).max(100).required().messages({
        "string.min": "Enter a valid city or town name",
      }),
    });
    return schema.validate(data, { abortEarly: false });
  },
};
