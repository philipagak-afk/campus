
const Product = require('../models/Product')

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

module.exports = {
  createProduct,
}
