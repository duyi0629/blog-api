const Joi = require('joi');

const createCarouselItemSchema = Joi.object({
  imageUrl: Joi.string().uri().required()
    .messages({
      'string.uri': 'Image URL must be a valid URI',
      'any.required': 'Image URL is required',
    }),
  title: Joi.string().trim().max(200).required()
    .messages({
      'string.max': 'Title must not exceed 200 characters',
      'any.required': 'Title is required',
    }),
  excerpt: Joi.string().trim().max(500).default('')
    .messages({
      'string.max': 'Excerpt must not exceed 500 characters',
    }),
  actionType: Joi.string().valid('post', 'url', 'search', 'map').required()
    .messages({
      'any.only': 'Action type must be one of: post, url, search, map',
      'any.required': 'Action type is required',
    }),
  actionValue: Joi.string().trim().required()
    .messages({
      'any.required': 'Action value is required',
    }),
  sortOrder: Joi.number().integer().min(0).default(0)
    .messages({
      'number.integer': 'Sort order must be an integer',
      'number.min': 'Sort order must be non-negative',
    }),
  aspectRatio: Joi.string().valid('1:1', '4:3', '3:4', '16:9', '9:16', 'auto').default('auto')
    .messages({
      'any.only': 'Aspect ratio must be one of: 1:1, 4:3, 3:4, 16:9, 9:16, auto',
    }),
  isEnabled: Joi.boolean().default(true),
});

const updateCarouselItemSchema = Joi.object({
  imageUrl: Joi.string().uri()
    .messages({
      'string.uri': 'Image URL must be a valid URI',
    }),
  title: Joi.string().trim().max(200)
    .messages({
      'string.max': 'Title must not exceed 200 characters',
    }),
  excerpt: Joi.string().trim().max(500)
    .messages({
      'string.max': 'Excerpt must not exceed 500 characters',
    }),
  actionType: Joi.string().valid('post', 'url', 'search', 'map')
    .messages({
      'any.only': 'Action type must be one of: post, url, search, map',
    }),
  actionValue: Joi.string().trim(),
  sortOrder: Joi.number().integer().min(0)
    .messages({
      'number.integer': 'Sort order must be an integer',
      'number.min': 'Sort order must be non-negative',
    }),
  aspectRatio: Joi.string().valid('1:1', '4:3', '3:4', '16:9', '9:16', 'auto')
    .messages({
      'any.only': 'Aspect ratio must be one of: 1:1, 4:3, 3:4, 16:9, 9:16, auto',
    }),
  isEnabled: Joi.boolean(),
}).min(1).messages({
  'object.min': 'At least one field must be provided',
});

module.exports = { createCarouselItemSchema, updateCarouselItemSchema };
