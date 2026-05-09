const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  siteTitle: {
    type: String,
    default: '我的博客',
    trim: true,
  },
  siteDescription: {
    type: String,
    default: '',
    trim: true,
  },
  logoUrl: {
    type: String,
    default: '',
    trim: true,
  },
  footerCopyright: {
    type: String,
    default: '',
    trim: true,
  },
  socialLinks: {
    github: {
      type: String,
      default: '',
      trim: true,
    },
    twitter: {
      type: String,
      default: '',
      trim: true,
    },
  },
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
