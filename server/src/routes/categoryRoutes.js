
const express = require('express')
const router = express.Router()

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController')

const { protect } = require('../middleware/authMiddleware')

// Get all active categories
router.get('/', getCategories)

// Create a new category (admin only)
router.post('/', protect, createCategory)

// Get a single category
router.get('/:id', getCategoryById)

// Update a category (admin only)
router.put('/:id', protect, updateCategory)

// Delete a category (admin only)
router.delete('/:id', protect, deleteCategory)

module.exports = router
