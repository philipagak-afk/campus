
const express = require('express')
const router = express.Router()

const {
  createProduct,
  getProducts,
} = require('../controllers/productController')

const { protect } = require('../middleware/authMiddleware')

// Create a new product listing
router.post('/', protect, createProduct)

// Get all available products
router.get('/', getProducts)

module.exports = router
