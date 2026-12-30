const Joi = require("joi");

module.exports = {
  validateRegister: data => {
    const schema = Joi.object({
      name: Joi.string().min(3).max(50).required(),
      email: Joi.string().email().required(),
      password: Joi.string().min(8).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateLogin: data => {
    const schema = Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateVerifyOTP: data => {
    const schema = Joi.object({
      email: Joi.string().email().required(),
      otp: Joi.string().length(6).pattern(/^[0-9]+$/).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateGoogleAuth: data => {
    const schema = Joi.object({
      code: Joi.string().required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateForgotPassword: data => {
    const schema = Joi.object({
      email: Joi.string().email().required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateVerifyPasswordResetOTP: data => {
    const schema = Joi.object({
      email: Joi.string().email().required(),
      otp: Joi.string().length(6).pattern(/^[0-9]+$/).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateResetPassword: data => {
    const schema = Joi.object({
      resetToken: Joi.string().required(),
      newPassword: Joi.string().min(8).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
};
