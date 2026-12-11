
const express = require('express')
const router = express.Router()

const {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
} = require('../controllers/authController')

const { protect } = require('../middleware/authMiddleware')

// Register a new user
router.post('/register', registerUser)

// Login an existing user
router.post('/login', loginUser)

// Get logged-in user
router.get('/me', protect, getMe)

// Update user profile
router.put('/profile', protect, updateProfile)

module.exports = router
