
const express = require('express')
const router = express.Router()

const {
  getCategories,
  getCategoryById,
} = require('../controllers/categoryController')

// Get all active categories
router.get('/', getCategories)

// Get a single category
router.get('/:id', getCategoryById)

module.exports = router
