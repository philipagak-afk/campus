
const express = require('express')
const router = express.Router()

const { createProduct } = require('../controllers/productController')
const { protect } = require('../middleware/authMiddleware')

// Create a new product listing
router.post('/', protect, createProduct)

module.exports = router
