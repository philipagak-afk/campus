
const express = require('express')
const router = express.Router()

const {
  getUniversities,
  getUniversityById,
  getAllUniversitiesAdmin,
  createUniversity,
  updateUniversity,
  deleteUniversity,
} = require('../controllers/universityController')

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

// Get all verified universities (public)
router.get('/', getUniversities)

// Get all universities, including deactivated ones (admin only)
router.get('/admin/all', protect, adminOnly, getAllUniversitiesAdmin)

// Create a university (admin only)
router.post('/', protect, adminOnly, createUniversity)

// Get a single verified university (public)
router.get('/:id', getUniversityById)

// Update a university (admin only)
router.put('/:id', protect, adminOnly, updateUniversity)

// Deactivate a university (admin only)
router.delete('/:id', protect, adminOnly, deleteUniversity)

module.exports = router
