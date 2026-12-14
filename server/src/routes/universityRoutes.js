
const express = require('express')
const router = express.Router()

const {
  getUniversities,
  getUniversityById,
  createUniversity,
  updateUniversity,
  deleteUniversity,
} = require('../controllers/universityController')

const { protect } = require('../middleware/authMiddleware')

// Get all universities
router.get('/', getUniversities)

// Create a university
router.post('/', protect, createUniversity)

// Get a single university
router.get('/:id', getUniversityById)

// Update a university
router.put('/:id', protect, updateUniversity)

// Deactivate a university
router.delete('/:id', protect, deleteUniversity)

module.exports = router
