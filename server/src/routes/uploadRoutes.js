const express = require('express')
const router = express.Router()

const {
  uploadProductImages,
  uploadProfilePicture,
} = require('../controllers/uploadController')

const { protect } = require('../middleware/authMiddleware')
const upload = require('../middleware/uploadMiddleware')

// Upload product images
router.post(
  '/products',
  protect,
  upload.array('images', 5),
  uploadProductImages
)

// Upload profile picture
router.post(
  '/profile',
  protect,
  upload.single('image'),
  uploadProfilePicture
)

module.exports = router