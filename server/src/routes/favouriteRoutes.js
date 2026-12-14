
const express = require('express')
const router = express.Router()

const {
  addFavourite,
  getMyFavourites,
  removeFavourite,
} = require('../controllers/favouriteController')

const { protect } = require('../middleware/authMiddleware')

// Add a product to favourites
router.post('/', protect, addFavourite)

// Get logged-in user's favourites
router.get('/', protect, getMyFavourites)

// Remove a product from favourites
router.delete('/:productId', protect, removeFavourite)

module.exports = router
