
const mongoose = require('mongoose')

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
    },

    phone: {
      type: String,
      trim: true,
      default: '',
    },

    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'University',
      default: null,
    },

    profilePicture: {
      type: String,
      default: '',
    },

    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

const User = mongoose.model('User', userSchema)

module.exports = User
