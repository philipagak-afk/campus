
const express = require('express')
const router = express.Router()

const {
  startConversation,
  getMyConversations,
  getConversationById,
  sendMessage,
  getConversationMessages,
  markMessagesAsRead,
} = require('../controllers/conversationController')

const { protect } = require('../middleware/authMiddleware')

// Start a conversation
router.post('/', protect, startConversation)

// Get my conversations
router.get('/', protect, getMyConversations)

// Get a single conversation
router.get('/:id', protect, getConversationById)

// Send a message
router.post('/:id/messages', protect, sendMessage)

// Get conversation messages
router.get('/:id/messages', protect, getConversationMessages)

// Mark incoming messages as read
router.put('/:id/read', protect, markMessagesAsRead)

module.exports = router
