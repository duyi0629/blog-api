const Joi = require('joi');

const registerSchema = Joi.object({
  username: Joi.string().trim().min(3).max(30).required()
    .messages({ 'string.min': 'Username must be at least 3 characters' }),
  email: Joi.string().email().required()
    .messages({ 'string.email': 'Invalid email format' }),
  password: Joi.string().min(6).max(100).required()
    .messages({ 'string.min': 'Password must be at least 6 characters' }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

module.exports = { registerSchema, loginSchema };
