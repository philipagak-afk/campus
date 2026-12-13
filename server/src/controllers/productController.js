
const Product = require('../models/Product')
require('../models/Category')
require('../models/User')
require('../models/University')

// Create a new product listing
const createProduct = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      condition,
      category,
      university,
      location,
      images,
    } = req.body

    if (!title || !description || price === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the title, description, price and category',
      })
    }

    if (Number(price) < 0 || Number.isNaN(Number(price))) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid price',
      })
    }

    const product = await Product.create({
      title,
      description,
      price: Number(price),
      condition,
      category,
      seller: req.user._id,
      university: university || req.user.university,
      location,
      images,
    })

    res.status(201).json({
      success: true,
      message: 'Product listing created successfully',
      product,
    })
  } catch (error) {
    console.error('Create product error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to create product listing',
    })
  }
}


const getProducts = async (req, res) => {
  try {
    const products = await Product.find({
      status: 'available',
    })
      .populate('seller', 'fullName email')
      .populate('category', 'name')
      .populate('university', 'name abbreviation')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    })
  } catch (error) {
    console.error('Get products error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve products',
    })
  }
}


// Get a single product by ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'fullName email phone')
      .populate('category', 'name description')
      .populate('university', 'name abbreviation location')

    if (!product || product.status !== 'available') {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    res.status(200).json({
      success: true,
      product,
    })
  } catch (error) {
    console.error('Get product error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve product',
    })
  }
}


// Update a product listing
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    // Only the seller who created the listing can update it
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this product',
      })
    }

    const {
      title,
      description,
      price,
      condition,
      category,
      location,
      images,
    } = req.body

    if (price !== undefined && (
      price === null ||
      price === '' ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    )) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid price',
      })
    }

    if (title !== undefined) product.title = title
    if (description !== undefined) product.description = description
    if (price !== undefined) product.price = Number(price)
    if (condition !== undefined) product.condition = condition
    if (category !== undefined) product.category = category
    if (location !== undefined) product.location = location
    if (images !== undefined) product.images = images

    await product.save()

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product,
    })
  } catch (error) {
    console.error('Update product error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to update product',
    })
  }
}


const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    // Only the seller who created the listing can delete it
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this product',
      })
    }

    await product.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    })
  } catch (error) {
    console.error('Delete product error:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to delete product',
    })
  }
}




module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
}
