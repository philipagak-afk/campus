
const express = require('express')
const router = express.Router()

const {
  createReport,
  getMyReports,
  getAllReports,
  getReportById,
  updateReportStatus,
  deleteReport,
} = require('../controllers/reportController')

const { protect } = require('../middleware/authMiddleware')

// Check whether the logged-in user is an administrator
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrators only.',
    })
  }

  next()
}

// Student routes
router.post('/', protect, createReport)
router.get('/my', protect, getMyReports)

// Administrator routes
router.get('/', protect, adminOnly, getAllReports)
router.get('/:id', protect, adminOnly, getReportById)
router.put('/:id', protect, adminOnly, updateReportStatus)
router.delete('/:id', protect, adminOnly, deleteReport)

module.exports = router
