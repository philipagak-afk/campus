
const User = require('../models/User')

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('university', 'name abbreviation')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users.',
    })
  }
}

// Get one user
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('university', 'name abbreviation')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      })
    }

    res.status(200).json({
      success: true,
      user,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user.',
    })
  }
}

// Activate or deactivate a user
const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'A valid account status is required.',
      })
    }

    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      })
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account.',
      })
    }

    user.isActive = isActive
    await user.save()

    res.status(200).json({
      success: true,
      message: `User account ${isActive ? 'activated' : 'deactivated'} successfully.`,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        isActive: user.isActive,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update user status.',
    })
  }
}

module.exports = {
  getAllUsers,
  getUserById,
  updateUserStatus,
}
