const Comment = require('../models/Comment');
const Post = require('../models/Post');

/**
 * GET /api/comments/:postId
 * Get all approved comments for a post
 */
const getComments = async (ctx) => {
  const { postId } = ctx.params;

  // Verify post exists
  const post = await Post.findById(postId);
  if (!post) {
    ctx.throw(404, 'Post not found');
  }

  // Get all approved comments for this post
  const comments = await Comment.find({ postId, status: 'approved' })
    .populate('author', 'username githubUsername githubAvatar githubProfileUrl')
    .sort({ createdAt: 1 })
    .lean();

  // Build tree structure
  const commentMap = new Map();
  const rootComments = [];

  comments.forEach(comment => {
    comment.replies = [];
    commentMap.set(comment._id.toString(), comment);
  });

  comments.forEach(comment => {
    if (comment.parentId) {
      const parent = commentMap.get(comment.parentId.toString());
      if (parent) {
        parent.replies.push(comment);
      } else {
        // If parent not found, treat as root comment
        rootComments.push(comment);
      }
    } else {
      rootComments.push(comment);
    }
  });

  ctx.body = {
    comments: rootComments,
    total: comments.length,
  };
};

/**
 * POST /api/comments/:postId
 * Create a new comment
 */
const createComment = async (ctx) => {
  const { postId } = ctx.params;
  const { content, parentId } = ctx.request.body;
  const userId = ctx.state.user.id;

  // Verify post exists
  const post = await Post.findById(postId);
  if (!post) {
    ctx.throw(404, 'Post not found');
  }

  // Validate parent comment if replying
  let parentComment = null;
  let depth = 0;

  if (parentId) {
    parentComment = await Comment.findById(parentId);
    if (!parentComment) {
      ctx.throw(404, 'Parent comment not found');
    }

    if (parentComment.postId.toString() !== postId) {
      ctx.throw(400, 'Parent comment does not belong to this post');
    }

    depth = parentComment.depth + 1;

    if (depth > 3) {
      ctx.throw(400, 'Maximum reply depth exceeded');
    }
  }

  // Check moderation info
  const moderation = ctx.state.moderation || {};

  // Determine comment status
  let status = 'approved';
  const filteredWords = [];
  if (moderation.hasProfanity) {
    status = 'pending';
    filteredWords.push(...(moderation.filteredWords || []));
  }

  // Create comment
  const comment = await Comment.create({
    postId,
    author: userId,
    content,
    parentId: parentId || null,
    depth,
    status,
    filteredWords,
  });

  // Populate author info for response
  const populatedComment = await Comment.findById(comment._id)
    .populate('author', 'username githubUsername githubAvatar githubProfileUrl')
    .lean();

  ctx.status = 201;
  ctx.body = {
    comment: populatedComment,
    status: status,
  };
};

/**
 * POST /api/comments/:id/like
 * Like or unlike a comment
 */
const likeComment = async (ctx) => {
  const { id } = ctx.params;
  const userId = ctx.state.user.id;

  const comment = await Comment.findById(id);
  if (!comment) {
    ctx.throw(404, 'Comment not found');
  }

  // Check if user already liked this comment
  const likeIndex = comment.likes.indexOf(userId);

  if (likeIndex > -1) {
    // Unlike
    comment.likes.splice(likeIndex, 1);
  } else {
    // Like
    comment.likes.push(userId);
  }

  await comment.save();

  ctx.body = {
    liked: likeIndex === -1,
    likeCount: comment.likes.length,
  };
};

/**
 * GET /api/comments/pending
 * Get all pending comments for review (admin only)
 */
const getPendingComments = async (ctx) => {
  const page = Math.max(1, parseInt(ctx.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(ctx.query.limit) || 10));
  const skip = (page - 1) * limit;

  const [comments, total] = await Promise.all([
    Comment.find({ status: 'pending' })
      .populate('author', 'username email')
      .populate('postId', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Comment.countDocuments({ status: 'pending' }),
  ]);

  ctx.body = {
    comments,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * PUT /api/comments/:id/approve
 * Approve a pending comment
 */
const approveComment = async (ctx) => {
  const { id } = ctx.params;

  const comment = await Comment.findByIdAndUpdate(
    id,
    { status: 'approved' },
    { new: true }
  ).populate('author', 'username email');

  if (!comment) {
    ctx.throw(404, 'Comment not found');
  }

  ctx.body = { comment };
};

/**
 * PUT /api/comments/:id/reject
 * Reject a pending comment
 */
const rejectComment = async (ctx) => {
  const { id } = ctx.params;

  const comment = await Comment.findByIdAndUpdate(
    id,
    { status: 'rejected' },
    { new: true }
  ).populate('author', 'username email');

  if (!comment) {
    ctx.throw(404, 'Comment not found');
  }

  ctx.body = { comment };
};

/**
 * DELETE /api/comments/:id
 * Delete a comment (author or admin only)
 */
const deleteComment = async (ctx) => {
  const { id } = ctx.params;
  const userId = ctx.state.user.id;
  const userRole = ctx.state.user.role;

  const comment = await Comment.findById(id);
  if (!comment) {
    ctx.throw(404, 'Comment not found');
  }

  // Check permissions: admin or comment author
  // Convert both to string for comparison
  if (userRole !== 'admin' && comment.author.toString() !== userId.toString()) {
    ctx.throw(403, 'You do not have permission to delete this comment');
  }

  // If this is a root comment, delete all replies
  if (comment.depth === 0) {
    await Comment.deleteMany({ parentId: comment._id });
  }

  await Comment.findByIdAndDelete(id);

  ctx.status = 204;
};

module.exports = {
  getComments,
  createComment,
  likeComment,
  deleteComment,
  getPendingComments,
  approveComment,
  rejectComment,
};
