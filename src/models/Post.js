const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  summary: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500,
  },
  content: {
    type: String,
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  tags: {
    type: [String],
    default: [],
    index: true,
  },
  coverImage: {
    type: String,
    default: '',
  },
  viewCount: {
    type: Number,
    default: 0,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true });

// Virtual for estimated reading time (Chinese: ~300 chars/min, English: ~200 words/min)
postSchema.virtual('readingTime').get(function () {
  const content = this.content || '';
  // Count Chinese characters
  const chineseChars = (content.match(/[\u4e00-\u9fff]/g) || []).length;
  // Count English words
  const englishWords = (content.match(/[a-zA-Z]+/g) || []).length;
  // Calculate time: Chinese chars / 300 + English words / 200
  const minutes = Math.ceil(chineseChars / 300 + englishWords / 200);
  return Math.max(1, minutes);
});

postSchema.set('toJSON', { virtuals: true });
postSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Post', postSchema);
