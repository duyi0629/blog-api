const Joi = require('joi');

const createPostSchema = Joi.object({
  title: Joi.string().trim().max(200).required(),
  summary: Joi.string().trim().max(500).required(),
  content: Joi.string().required(),
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required()
    .messages({ 'string.pattern.base': 'Date must be in YYYY-MM-DD format' }),
  tags: Joi.array().items(Joi.string().trim()).default([]),
  coverImage: Joi.string().uri().allow('').default(''),
});

const updatePostSchema = Joi.object({
  title: Joi.string().trim().max(200),
  summary: Joi.string().trim().max(500),
  content: Joi.string(),
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/)
    .messages({ 'string.pattern.base': 'Date must be in YYYY-MM-DD format' }),
  tags: Joi.array().items(Joi.string().trim()),
  coverImage: Joi.string().uri().allow(''),
}).min(1).messages({ 'object.min': 'At least one field must be provided' });

module.exports = { createPostSchema, updatePostSchema };
