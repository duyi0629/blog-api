const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticate = async (ctx, next) => {
  const header = ctx.get('Authorization');
  if (!header || !header.startsWith('Bearer ')) {
    ctx.throw(401, 'Authentication required');
  }

  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) {
      ctx.throw(401, 'User not found');
    }
    ctx.state.user = { id: user._id, username: user.username, email: user.email, role: user.role };
  } catch (err) {
    if (err.status === 401) throw err;
    ctx.throw(401, 'Invalid token');
  }

  await next();
};

const authorize = (...roles) => {
  return async (ctx, next) => {
    if (!ctx.state.user) {
      ctx.throw(401, 'Authentication required');
    }
    if (!roles.includes(ctx.state.user.role)) {
      ctx.throw(403, 'Insufficient permissions');
    }
    await next();
  };
};

module.exports = { authenticate, authorize };
