const mongoose = require('mongoose');

const carouselItemSchema = new mongoose.Schema({
  imageUrl: {
    type: String,
    required: true,
    trim: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  excerpt: {
    type: String,
    trim: true,
    maxlength: 500,
    default: '',
  },
  actionType: {
    type: String,
    required: true,
    enum: ['post', 'url', 'search', 'map'],
    default: 'url',
  },
  actionValue: {
    type: String,
    required: true,
    trim: true,
  },
  sortOrder: {
    type: Number,
    default: 0,
  },
  aspectRatio: {
    type: String,
    enum: ['1:1', '4:3', '3:4', '16:9', '9:16', 'auto'],
    default: 'auto',
  },
  isEnabled: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

// 复合索引用于高效查询
carouselItemSchema.index({ sortOrder: 1, isEnabled: 1 });

module.exports = mongoose.model('CarouselItem', carouselItemSchema);
