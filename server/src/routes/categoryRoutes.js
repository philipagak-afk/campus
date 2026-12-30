
const express = require('express')
const router = express.Router()

const {
  getCategories,
  getAllCategoriesAdmin,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController')

const { protect } = require('../middleware/authMiddleware')

// Admin authorization
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrators only.',
    })
  }

  next()
}

// Get active categories (public)
router.get('/', getCategories)

// Get all categories, including inactive (admin only)
// Keep this route before /:id
router.get('/admin/all', protect, adminOnly, getAllCategoriesAdmin)

// Create a category (admin only)
router.post('/', protect, adminOnly, createCategory)

// Get a single active category
router.get('/:id', getCategoryById)

// Update a category (admin only)
router.put('/:id', protect, adminOnly, updateCategory)

// Deactivate a category (admin only)
router.delete('/:id', protect, adminOnly, deleteCategory)

module.exports = router
