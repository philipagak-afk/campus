
const express = require('express')
const router = express.Router()

const {
  getCategories,
  getCategoryById,
  createCategory,
} = require('../controllers/categoryController')

const { protect } = require('../middleware/authMiddleware')

// Get all active categories
router.get('/', getCategories)

// Create a new category (admin only)
router.post('/', protect, createCategory)

// Get a single category
router.get('/:id', getCategoryById)

module.exports = router
