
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

module.exports = {
  createProduct,
  getProducts,
}
