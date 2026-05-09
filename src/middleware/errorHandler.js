module.exports = async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    const status = err.status || err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    // Mongoose validation error
    if (err.name === 'ValidationError' && err.errors) {
      ctx.status = 400;
      ctx.body = {
        error: {
          status: 400,
          message: 'Validation Error',
          details: Object.values(err.errors).map(e => e.message),
        },
      };
      return;
    }

    // Mongoose duplicate key error
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      ctx.status = 409;
      ctx.body = {
        error: {
          status: 409,
          message: `${field} already exists`,
        },
      };
      return;
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      ctx.status = 401;
      ctx.body = {
        error: {
          status: 401,
          message: err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token',
        },
      };
      return;
    }

    ctx.status = status;
    ctx.body = {
      error: {
        status,
        message,
      },
    };
  }
};
