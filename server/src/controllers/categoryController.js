
const Category = require('../models/Category')

// Get all active categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      isActive: true,
    }).sort({ name: 1 })

    res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    })
  } catch (error) {
    console.error('Get categories error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve categories',
    })
  }
}

module.exports = {
  getCategories,
}
