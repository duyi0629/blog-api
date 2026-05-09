const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
    index: true,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 5000,
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    sparse: true,
    index: true,
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  status: {
    type: String,
    enum: ['approved', 'pending', 'rejected'],
    default: 'approved',
    index: true,
  },
  reportCount: {
    type: Number,
    default: 0,
  },
  filteredWords: [{
    type: String,
  }],
  depth: {
    type: Number,
    default: 0,
    min: 0,
    max: 3,
  },
}, { timestamps: true });

// Compound index for efficient queries
commentSchema.index({ postId: 1, status: 1, createdAt: 1 });
commentSchema.index({ parentId: 1 }, { sparse: true });

module.exports = mongoose.model('Comment', commentSchema);
