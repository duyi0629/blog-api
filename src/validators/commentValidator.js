const Joi = require('joi');

const createCommentSchema = Joi.object({
  content: Joi.string()
    .required()
    .trim()
    .min(1)
    .max(5000)
    .messages({
      'string.empty': '评论内容不能为空',
      'string.max': '评论内容不能超过5000字符',
      'any.required': '评论内容是必填项',
    }),
  parentId: Joi.string()
    .optional()
    .allow(null, '')
    .pattern(/^[0-9a-fA-F]{24}$/)
    .messages({
      'string.pattern.base': '无效的父评论ID',
    }),
});

module.exports = {
  createCommentSchema,
};
