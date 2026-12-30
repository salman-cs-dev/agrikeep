const Joi = require("joi");

const emailSchema = Joi.string().trim().lowercase().email().required();
const otpSchema = Joi.string().length(6).pattern(/^[0-9]+$/).required();

module.exports = {
  validateRegister: data => {
    const schema = Joi.object({
      name: Joi.string().trim().min(3).max(50).required(),
      email: emailSchema,
      password: Joi.string().min(8).required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateLogin: data => {
    const schema = Joi.object({
      email: emailSchema,
      password: Joi.string().required(),
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateVerifyOTP: data => {
    const schema = Joi.object({
      email: Joi.string().trim().lowercase().email(),
      verificationToken: Joi.string(),
      otp: otpSchema,
    }).or("email", "verificationToken");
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
      email: emailSchema,
    });
    return schema.validate(data, { abortEarly: false });
  },
  validateVerifyPasswordResetOTP: data => {
    const schema = Joi.object({
      email: emailSchema,
      otp: otpSchema,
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
