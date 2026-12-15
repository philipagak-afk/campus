const Review = require('../models/Review')
const User = require('../models/User')
const Product = require('../models/Product')
const Notification = require('../models/Notification')


 // Create a review
const createReview = async (req, res) => {
  try {
    const { reviewedUser, product, rating, comment } = req.body

    if (!reviewedUser || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Reviewed user and rating are required',
      })
    }

    if (req.user._id.toString() === reviewedUser) {
      return res.status(400).json({
        success: false,
        message: 'You cannot review yourself',
      })
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a whole number between 1 and 5',
      })
    }

    const user = await User.findById(reviewedUser)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User being reviewed not found',
      })
    }

    if (product) {
      const productExists = await Product.findById(product)

      if (!productExists) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        })
      }

      if (productExists.seller.toString() !== reviewedUser) {
        return res.status(400).json({
          success: false,
          message: 'The product does not belong to the user being reviewed',
        })
      }
    }

    const existingReview = await Review.findOne({
      reviewer: req.user._id,
      reviewedUser,
      product: product || null,
    })

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: 'You have already reviewed this user for this product',
      })
    }

    const review = await Review.create({
      reviewer: req.user._id,
      reviewedUser,
      product: product || null,
      rating,
      comment,
    })

    try {
  await Notification.create({
    recipient: reviewedUser,
    sender: req.user._id,
    type: 'new-review',
    message: 'You have received a new review.',
    relatedProduct: product || null,
  })
} catch (notificationError) {
  console.error('Review notification error:', notificationError)
}

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      review,
    })
  } catch (error) {
    console.error('Create review error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to create review',
    })
  }
}


 // Get all reviews for a user
const getUserReviews = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    const reviews = await Review.find({
      reviewedUser: req.params.userId,
    })
      .populate('reviewer', 'fullName profilePicture')
      .populate('product', 'title price images')
      .sort({ createdAt: -1 })

    const totalReviews = reviews.length

    const averageRating = totalReviews
      ? reviews.reduce((total, review) => total + review.rating, 0) / totalReviews
      : 0

    res.status(200).json({
      success: true,
      totalReviews,
      averageRating: Number(averageRating.toFixed(1)),
      reviews,
    })
  } catch (error) {
    console.error('Get user reviews error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve user reviews',
    })
  }
}


 // Get a single review
const getReviewById = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('reviewer', 'fullName profilePicture')
      .populate('reviewedUser', 'fullName profilePicture')
      .populate('product', 'title price images')

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      })
    }

    res.status(200).json({
      success: true,
      review,
    })
  } catch (error) {
    console.error('Get review error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve review',
    })
  }
}


 // Update an existing review
const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      })
    }

    if (review.reviewer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own reviews',
      })
    }

    const { rating, comment } = req.body

    if (rating !== undefined) {
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          message: 'Rating must be a whole number between 1 and 5',
        })
      }

      review.rating = rating
    }

    if (comment !== undefined) {
      review.comment = comment
    }

    await review.save()

    res.status(200).json({
      success: true,
      message: 'Review updated successfully',
      review,
    })
  } catch (error) {
    console.error('Update review error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to update review',
    })
  }
}


 // Delete an existing review
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      })
    }

    if (review.reviewer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own reviews',
      })
    }

    await review.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
    })
  } catch (error) {
    console.error('Delete review error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to delete review',
    })
  }
}


module.exports = {
  createReview,
  getUserReviews,
  getReviewById,
  updateReview,
  deleteReview,
}
