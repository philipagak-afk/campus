const Notification = require('../models/Notification')


const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id,
    })
      .populate('sender', 'fullName profilePicture')
      .populate('relatedProduct', 'title price images')
      .populate('relatedConversation')
      .sort({ createdAt: -1 })

    const unreadCount = notifications.filter(
      (notification) => !notification.isRead
    ).length

    res.status(200).json({
      success: true,
      totalNotifications: notifications.length,
      unreadCount,
      notifications,
    })
  } catch (error) {
    console.error('Get notifications error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve notifications',
    })
  }
}


const getUnreadNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id,
      isRead: false,
    })
      .populate('sender', 'fullName profilePicture')
      .populate('relatedProduct', 'title price images')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      totalUnread: notifications.length,
      notifications,
    })
  } catch (error) {
    console.error('Get unread notifications error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve unread notifications',
    })
  }
}


const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id,
    })

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      })
    }

    notification.isRead = true

    await notification.save()

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      notification,
    })
  } catch (error) {
    console.error('Mark notification as read error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to update notification',
    })
  }
}



const markAllNotificationsAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false,
      },
      {
        $set: { isRead: true },
      }
    )

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      updatedCount: result.modifiedCount,
    })
  } catch (error) {
    console.error('Mark all notifications as read error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to update notifications',
    })
  }
}



const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id,
    })

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      })
    }

    await notification.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully',
    })
  } catch (error) {
    console.error('Delete notification error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to delete notification',
    })
  }
}


const deleteAllNotifications = async (req, res) => {
  try {
    const result = await Notification.deleteMany({
      recipient: req.user._id,
    })

    res.status(200).json({
      success: true,
      message: 'All notifications deleted successfully',
      deletedCount: result.deletedCount,
    })
  } catch (error) {
    console.error('Delete all notifications error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to delete notifications',
    })
  }
}


module.exports = {
  getMyNotifications,
  getUnreadNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
}
