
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


// Create a new category (admin only)
const createCategory = async (req, res) => {
  try {
    // Check whether the logged-in user is an admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only administrators can create categories',
      })
    }

    const { name, description, image } = req.body

    // Check required fields
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required',
      })
    }

    // Check whether the category already exists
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


// Update an existing category (admin only)
const updateCategory = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only administrators can update categories',
      })
    }

    const category = await Category.findById(req.params.id)

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      })
    }

    const { name, description, image, isActive } = req.body

    if (name !== undefined) {
      if (!name.trim()) {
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

    if (description !== undefined) category.description = description
    if (image !== undefined) category.image = image
    if (isActive !== undefined) category.isActive = isActive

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


// Delete a category (admin only)
const deleteCategory = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only administrators can delete categories',
      })
    }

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
    console.error('Delete category error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to delete category',
    })
  }
}





module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
}
