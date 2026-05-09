const User = require('../models/User');

const list = async (ctx) => {
  const page = Math.max(1, parseInt(ctx.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(ctx.query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {};
  
  // 搜索功能：用户名或邮箱
  if (ctx.query.keyword) {
    const keyword = ctx.query.keyword;
    filter.$or = [
      { username: { $regex: keyword, $options: 'i' } },
      { email: { $regex: keyword, $options: 'i' } },
    ];
  }
  
  // 角色筛选
  if (ctx.query.role) {
    filter.role = ctx.query.role;
  }
  
  // 状态筛选
  if (ctx.query.status) {
    filter.status = ctx.query.status;
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  ctx.body = {
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getById = async (ctx) => {
  const user = await User.findById(ctx.params.id).select('-password');
  if (!user) {
    ctx.throw(404, '用户不存在');
  }
  ctx.body = { user };
};

const updateRole = async (ctx) => {
  const { role } = ctx.request.body;
  
  const user = await User.findById(ctx.params.id);
  if (!user) {
    ctx.throw(404, '用户不存在');
  }
  
  // 不能修改自己的角色
  if (user._id.toString() === ctx.state.user.id) {
    ctx.throw(403, '不能修改自己的角色');
  }
  
  user.role = role;
  await user.save();
  
  ctx.body = { user: { id: user._id, username: user.username, email: user.email, role: user.role } };
};

const updateStatus = async (ctx) => {
  const { status } = ctx.request.body;
  
  const user = await User.findById(ctx.params.id);
  if (!user) {
    ctx.throw(404, '用户不存在');
  }
  
  // 不能禁用自己
  if (user._id.toString() === ctx.state.user.id) {
    ctx.throw(403, '不能禁用自己');
  }
  
  user.status = status;
  await user.save();
  
  ctx.body = { user: { id: user._id, username: user.username, email: user.email, status: user.status } };
};

const remove = async (ctx) => {
  const userId = ctx.params.id;
  
  // 不能删除自己
  if (userId === ctx.state.user.id) {
    ctx.throw(403, '不能删除自己的账号');
  }
  
  const user = await User.findByIdAndDelete(userId);
  if (!user) {
    ctx.throw(404, '用户不存在');
  }
  
  ctx.status = 204;
};

module.exports = { list, getById, updateRole, updateStatus, remove };
