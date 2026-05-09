const Joi = require('joi');

const settingsValidator = Joi.object({
  siteTitle: Joi.string().trim().max(100).optional(),
  siteDescription: Joi.string().trim().max(500).optional(),
  logoUrl: Joi.string().uri().allow('').optional(),
  footerCopyright: Joi.string().trim().max(200).optional(),
  socialLinks: Joi.object({
    github: Joi.string().uri().allow('').optional(),
    twitter: Joi.string().uri().allow('').optional(),
  }).optional(),
});

module.exports = settingsValidator;
