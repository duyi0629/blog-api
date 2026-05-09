const Post = require('../models/Post');

const getAllTags = async (ctx) => {
  const tags = await Post.aggregate([
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { _id: 0, name: '$_id', count: 1 } },
  ]);

  ctx.body = { tags };
};

const getPostsByTag = async (ctx) => {
  const tag = decodeURIComponent(ctx.params.tag);
  const page = Math.max(1, parseInt(ctx.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(ctx.query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = { tags: tag };

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username'),
    Post.countDocuments(filter),
  ]);

  ctx.body = {
    tag,
    posts,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

module.exports = { getAllTags, getPostsByTag };
