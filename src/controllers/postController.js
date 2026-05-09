const Post = require('../models/Post');

const list = async (ctx) => {
  const page = Math.max(1, parseInt(ctx.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(ctx.query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {};
  if (ctx.query.tag) {
    filter.tags = ctx.query.tag;
  }

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username'),
    Post.countDocuments(filter),
  ]);

  ctx.body = {
    posts,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getById = async (ctx) => {
  // Increment view count
  await Post.findByIdAndUpdate(ctx.params.id, { $inc: { viewCount: 1 } });

  const post = await Post.findById(ctx.params.id).populate('author', 'username');
  if (!post) {
    ctx.throw(404, 'Post not found');
  }
  ctx.body = { post: post.toJSON() };
};

const create = async (ctx) => {
  const data = ctx.request.body;
  data.author = ctx.state.user.id;

  const post = await Post.create(data);
  await post.populate('author', 'username');

  ctx.status = 201;
  ctx.body = { post: post.toJSON() };
};

const update = async (ctx) => {
  const post = await Post.findByIdAndUpdate(
    ctx.params.id,
    ctx.request.body,
    { new: true, runValidators: true }
  ).populate('author', 'username');

  if (!post) {
    ctx.throw(404, 'Post not found');
  }
  ctx.body = { post: post.toJSON() };
};

const remove = async (ctx) => {
  const post = await Post.findByIdAndDelete(ctx.params.id);
  if (!post) {
    ctx.throw(404, 'Post not found');
  }
  ctx.status = 204;
};

// Search posts by title
const search = async (ctx) => {
  const { q } = ctx.query;
  if (!q || !q.trim()) {
    ctx.body = { posts: [] };
    return;
  }
  const posts = await Post.find({ title: { $regex: q, $options: 'i' } })
    .sort({ viewCount: -1 })
    .limit(20)
    .populate('author', 'username');
  ctx.body = { posts: posts.map(p => p.toJSON()) };
};

// Get top 10 most viewed posts
const topViewed = async (ctx) => {
  const limit = Math.min(20, Math.max(1, parseInt(ctx.query.limit) || 10));
  const posts = await Post.find({})
    .sort({ viewCount: -1 })
    .limit(limit)
    .populate('author', 'username');
  ctx.body = { posts: posts.map(p => p.toJSON()) };
};

// Get posts by date
const getByDate = async (ctx) => {
  const { date } = ctx.params;
  // Validate date format YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    ctx.throw(400, 'Invalid date format. Use YYYY-MM-DD');
  }
  const posts = await Post.find({ date })
    .sort({ createdAt: -1 })
    .populate('author', 'username');
  ctx.body = { posts: posts.map(p => p.toJSON()) };
};

// Get all dates that have posts
const getPostDates = async (ctx) => {
  const dates = await Post.distinct('date');
  ctx.body = { dates: dates.sort() };
};

module.exports = { list, getById, create, update, remove, search, topViewed, getByDate, getPostDates };
