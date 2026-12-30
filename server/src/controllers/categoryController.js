
const Category = require('../models/Category')

// Get all active categories (public)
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

// Get all categories (admin only)
const getAllCategoriesAdmin = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 })

    res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    })
  } catch (error) {
    console.error('Get all categories error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve categories',
    })
  }
}

// Get a single active category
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

// Create a category (admin only)
const createCategory = async (req, res) => {
  try {
    const { name, description, image } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required',
      })
    }

    const existingCategory = await Category.findOne({
      name: name.trim(),
    })

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: 'Category already exists',
      })
    }

    const category = await Category.create({
      name: name.trim(),
      description,
      image,
    })

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category,
    })
  } catch (error) {
    console.error('Create category error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to create category',
    })
  }
}

// Update a category (admin only)
const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      })
    }

    const { name, description, image, isActive } = req.body

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Category name cannot be empty',
        })
      }

      const existingCategory = await Category.findOne({
        name: name.trim(),
        _id: { $ne: category._id },
      })

      if (existingCategory) {
        return res.status(409).json({
          success: false,
          message: 'Another category already uses this name',
        })
      }

      category.name = name.trim()
    }

    if (description !== undefined) {
      category.description = description
    }

    if (image !== undefined) {
      category.image = image
    }

    if (isActive !== undefined) {
      if (typeof isActive !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'Invalid category status',
        })
      }

      category.isActive = isActive
    }

    await category.save()

    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      category,
    })
  } catch (error) {
    console.error('Update category error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to update category',
    })
  }
}

// Deactivate a category (admin only)
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      })
    }

    if (!category.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Category is already inactive',
      })
    }

    category.isActive = false

    await category.save()

    res.status(200).json({
      success: true,
      message: 'Category deactivated successfully',
      category,
    })
  } catch (error) {
    console.error('Deactivate category error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to deactivate category',
    })
  }
}

module.exports = {
  getCategories,
  getAllCategoriesAdmin,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
}
