
const express = require('express')
const router = express.Router()

const {
  getUniversities,
  getUniversityById,
  createUniversity,
} = require('../controllers/universityController')

const { protect } = require('../middleware/authMiddleware')

// Get all verified universities
router.get('/', getUniversities)

// Create a new university (admin only)
router.post('/', protect, createUniversity)

// Get a single university
router.get('/:id', getUniversityById)

module.exports = router
