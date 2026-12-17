
const Product = require('../models/Product')
require('../models/Category')
require('../models/University')

const getMyListings = async (req, res) => {
  try {
    const products = await Product.find({
      seller: req.user._id,
    })
      .populate('category', 'name')
      .populate('university', 'name abbreviation')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    })
  } catch (error) {
    console.error('Get my listings error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve your listings',
    })
  }
}

module.exports = {
  getMyListings,
}
