
const express = require('express')
const router = express.Router()

const {
  createReview,
  getUserReviews,
  getReviewById,
  updateReview,
  deleteReview,
} = require('../controllers/reviewController')

const { protect } = require('../middleware/authMiddleware')

// Create a review
router.post('/', protect, createReview)

// Get reviews for a particular user
router.get('/user/:userId', getUserReviews)

// Get a single review
router.get('/:id', getReviewById)

// Update a review
router.put('/:id', protect, updateReview)

// Delete a review
router.delete('/:id', protect, deleteReview)

module.exports = router
