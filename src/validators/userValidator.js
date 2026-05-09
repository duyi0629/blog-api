const Joi = require('joi');

const updateRoleSchema = Joi.object({
  role: Joi.string().valid('admin', 'visitor').required(),
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid('active', 'disabled').required(),
});

module.exports = {
  updateRoleSchema,
  updateStatusSchema,
};
