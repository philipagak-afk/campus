
const express = require('express')
const router = express.Router()

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
} = require('../controllers/productController')

const { protect } = require('../middleware/authMiddleware')

// Create a new product listing
router.post('/', protect, createProduct)

// Get all available products
router.get('/', getProducts)

// Get a single product
router.get('/:id', getProductById)

// Update a product listing
router.put('/:id', protect, updateProduct)

module.exports = router
