
const express = require('express')
const router = express.Router()

const {
  getMyNotifications,
  getUnreadNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} = require('../controllers/notificationController')

const { protect } = require('../middleware/authMiddleware')

// Get all notifications
router.get('/', protect, getMyNotifications)

// Get unread notifications
router.get('/unread', protect, getUnreadNotifications)

// Mark all notifications as read
router.put('/read-all', protect, markAllNotificationsAsRead)

// Mark one notification as read
router.put('/:id/read', protect, markNotificationAsRead)

// Delete all notifications
router.delete('/delete-all', protect, deleteAllNotifications)

// Delete one notification
router.delete('/:id', protect, deleteNotification)

module.exports = router
