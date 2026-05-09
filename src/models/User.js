const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
    index: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  password: {
    type: String,
    required: false,
    select: false,
  },
  // GitHub OAuth fields
  githubId: {
    type: String,
    unique: true,
    sparse: true,
  },
  githubUsername: {
    type: String,
    trim: true,
  },
  githubAvatar: {
    type: String,
  },
  githubProfileUrl: {
    type: String,
  },
  authProvider: {
    type: String,
    enum: ['local', 'github'],
    default: 'local',
  },
  role: {
    type: String,
    enum: ['admin', 'visitor'],
    default: 'visitor',
    index: true,
  },
  status: {
    type: String,
    enum: ['active', 'disabled'],
    default: 'active',
    index: true,
  },
}, { timestamps: true });

userSchema.pre('save', async function () {
  // Only hash password if it exists and is modified
  if (!this.password || !this.isModified('password')) {
    return;
  }
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (plainText) {
  return bcrypt.compare(plainText, this.password);
};

module.exports = mongoose.model('User', userSchema);
