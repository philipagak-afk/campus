
const mongoose = require('mongoose')

const universitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    abbreviation: {
      type: String,
      trim: true,
      default: '',
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ['university', 'college', 'technical-institute'],
      required: true,
    },

    website: {
      type: String,
      trim: true,
      default: '',
    },

    logo: {
      type: String,
      default: '',
    },

    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

const University = mongoose.model('University', universitySchema)

module.exports = University
