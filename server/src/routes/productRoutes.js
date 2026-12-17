
const express = require('express')
const router = express.Router()

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController')

const {
  getMyListings,
} = require('../controllers/myListingsController')

const { protect } = require('../middleware/authMiddleware')

// Create a new product listing
router.post('/', protect, createProduct)

// Get all listings belonging to the logged-in user
router.get('/my-listings', protect, getMyListings)

// Get all available products
router.get('/', getProducts)

// Get a single product
router.get('/:id', getProductById)

// Update a product listing
router.put('/:id', protect, updateProduct)

// Delete a product listing
router.delete('/:id', protect, deleteProduct)

module.exports = router
