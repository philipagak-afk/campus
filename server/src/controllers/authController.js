
const User = require('../models/User')
const University = require('../models/University')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// Register a new user
const registerUser = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      university,
    } = req.body

    if (!fullName || !email || !password || !university) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your name, email, password and university',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long',
      })
    }

    const universityExists = await University.findById(university)

    if (!universityExists) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid university',
      })
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      phone,
      university,
    })

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        university: user.university,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Registration error:', error)

    res.status(500).json({
      success: false,
      message: 'Server error during registration',
    })
  }
}

// Login an existing user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email and password',
      })
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    })

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated',
      })
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    )

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        university: user.university,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Login error:', error)

    res.status(500).json({
      success: false,
      message: 'Server error during login',
    })
  }
}

// Get currently logged-in user
const getMe = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        email: req.user.email,
        phone: req.user.phone,
        university: req.user.university,
        profilePicture: req.user.profilePicture,
        role: req.user.role,
      },
    })
  } catch (error) {
    console.error('Get user error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve user information',
    })
  }
}

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const { fullName, phone, university, profilePicture } = req.body

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    if (fullName !== undefined) user.fullName = fullName
    if (phone !== undefined) user.phone = phone

    if (university !== undefined) {
      const universityExists = await University.findById(university)

      if (!universityExists) {
        return res.status(400).json({
          success: false,
          message: 'Please select a valid university',
        })
      }

      user.university = university
    }

    if (profilePicture !== undefined) {
      user.profilePicture = profilePicture
    }

    await user.save()

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        university: user.university,
        profilePicture: user.profilePicture,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Profile update error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to update profile',
    })
  }
}

// Change account password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your current password and both new password fields',
      })
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long',
      })
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match',
      })
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Your new password must be different from your current password',
      })
    }

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    const isCurrentPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password
    )

    if (!isCurrentPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Your current password is incorrect',
      })
    }

    user.password = await bcrypt.hash(newPassword, 12)

    await user.save()

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    })
  } catch (error) {
    console.error('Password change error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to change password. Please try again.',
    })
  }
}

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  changePassword,
}
