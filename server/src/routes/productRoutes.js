
const express = require('express')
const router = express.Router()

const {
  createProduct,
  getProducts,
  getAllProductsAdmin,
  getProductById,
  updateProduct,
  deleteProduct,
  deleteProductAdmin,
} = require('../controllers/productController')

const { getMyListings } = require('../controllers/myListingsController')
const { protect } = require('../middleware/authMiddleware')

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrators only.',
    })
  }

  next()
}

// Create a new product listing
router.post('/', protect, createProduct)

// Get all listings belonging to the logged-in user
router.get('/my-listings', protect, getMyListings)

// Get all product listings (Admin only)
router.get('/admin/all', protect, adminOnly, getAllProductsAdmin)

// Delete any product listing (Admin only)
router.delete('/admin/:id', protect, adminOnly, deleteProductAdmin)

// Get all available products
router.get('/', getProducts)

// Get a single product
router.get('/:id', getProductById)

// Update a product listing
router.put('/:id', protect, updateProduct)

// Delete own product listing
router.delete('/:id', protect, deleteProduct)

module.exports = router
