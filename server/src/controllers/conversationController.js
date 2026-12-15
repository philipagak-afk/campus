const Conversation = require('../models/Conversation')
const Message = require('../models/Message')
const Product = require('../models/Product')
const Notification = require('../models/Notification')


 // Start a conversation about a product
const startConversation = async (req, res) => {
  try {
    const { productId } = req.body

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required',
      })
    }

    const product = await Product.findById(productId)

    if (!product || product.status !== 'available') {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unavailable',
      })
    }

    if (product.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot start a conversation about your own product',
      })
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, product.seller] },
      product: productId,
    })

    if (conversation) {
      return res.status(200).json({
        success: true,
        message: 'Conversation already exists',
        conversation,
      })
    }

    conversation = await Conversation.create({
      participants: [req.user._id, product.seller],
      product: productId,
    })

    res.status(201).json({
      success: true,
      message: 'Conversation started successfully',
      conversation,
    })
  } catch (error) {
    console.error('Start conversation error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to start conversation',
    })
  }
}


 // Get all conversations for the logged-in user
const getMyConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id,
      isActive: true,
    })
      .populate('participants', 'fullName profilePicture')
      .populate('product', 'title price images')
      .populate({
        path: 'lastMessage',
        select: 'text sender createdAt isRead',
      })
      .sort({ lastMessageAt: -1, updatedAt: -1 })

    res.status(200).json({
      success: true,
      count: conversations.length,
      conversations,
    })
  } catch (error) {
    console.error('Get conversations error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve conversations',
    })
  }
}


 // Get a single conversation
const getConversationById = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.user._id,
    })
      .populate('participants', 'fullName profilePicture')
      .populate('product', 'title price images')

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      })
    }

    res.status(200).json({
      success: true,
      conversation,
    })
  } catch (error) {
    console.error('Get conversation error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve conversation',
    })
  }
}


 // Send a message in a conversation
const sendMessage = async (req, res) => {
  try {
    const { text } = req.body

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message text is required',
      })
    }

    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.user._id,
      isActive: true,
    })

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found or inactive',
      })
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      text: text.trim(),
    })

    conversation.lastMessage = message._id
    conversation.lastMessageAt = new Date()

    await conversation.save()

    const recipient = conversation.participants.find(
  (participant) =>
    participant.toString() !== req.user._id.toString()
)

await Notification.create({
  recipient,
  sender: req.user._id,
  type: 'new-message',
  message: 'You have received a new message.',
  relatedConversation: conversation._id,
})

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      sentMessage: message,
    })
  } catch (error) {
    console.error('Send message error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to send message',
    })
  }
}


 // Get all messages in a conversation
const getConversationMessages = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.user._id,
    })

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      })
    }

    const messages = await Message.find({
      conversation: conversation._id,
    })
      .populate('sender', 'fullName profilePicture')
      .sort({ createdAt: 1 })

    res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    })
  } catch (error) {
    console.error('Get messages error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve messages',
    })
  }
}


 // Mark incoming messages as read
const markMessagesAsRead = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.user._id,
    })

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      })
    }

    const result = await Message.updateMany(
      {
        conversation: conversation._id,
        sender: { $ne: req.user._id },
        isRead: false,
      },
      {
        $set: { isRead: true },
      }
    )

    res.status(200).json({
      success: true,
      message: 'Messages marked as read',
      updatedCount: result.modifiedCount,
    })
  } catch (error) {
    console.error('Mark messages as read error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to mark messages as read',
    })
  }
}

module.exports = {
  startConversation,
  getMyConversations,
  getConversationById,
  sendMessage,
  getConversationMessages,
  markMessagesAsRead,
}