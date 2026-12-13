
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


// Get a single category by ID
const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)

    if (!category || !category.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      })
    }

    res.status(200).json({
      success: true,
      category,
    })
  } catch (error) {
    console.error('Get category error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve category',
    })
  }
}


module.exports = {
  getCategories,
  getCategoryById,
}
