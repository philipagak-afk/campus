
const express = require('express')
const router = express.Router()

const { uploadProductImages } = require('../controllers/uploadController')
const { protect } = require('../middleware/authMiddleware')
const upload = require('../middleware/uploadMiddleware')

// Upload product images
router.post(
  '/products',
  protect,
  upload.array('images', 5),
  uploadProductImages
)

module.exports = router
