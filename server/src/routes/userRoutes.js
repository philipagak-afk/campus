
const express = require('express')
const router = express.Router()

const {
  getAllUsers,
  getUserById,
  updateUserStatus,
} = require('../controllers/userController')

const { protect } = require('../middleware/authMiddleware')

// Administrator access only
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrators only.',
    })
  }

  next()
}

router.get('/', protect, adminOnly, getAllUsers)
router.get('/:id', protect, adminOnly, getUserById)
router.put('/:id/status', protect, adminOnly, updateUserStatus)

module.exports = router
