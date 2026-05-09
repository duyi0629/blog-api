const validate = (schema) => {
  return async (ctx, next) => {
    const { error, value } = schema.validate(ctx.request.body || {}, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      ctx.throw(400, error.details.map(d => d.message).join('; '));
    }
    ctx.request.body = value;
    await next();
  };
};

module.exports = validate;
