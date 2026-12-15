const Favourite = require('../models/Favourite')
const Product = require('../models/Product')
const Notification = require('../models/Notification')


 // Add a product to favourites
const addFavourite = async (req, res) => {
  try {
    const { productId } = req.body

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required',
      })
    }

    const product = await Product.findById(productId)

    if (!product || product.status !== 'available') {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unavailable',
      })
    }

    const existingFavourite = await Favourite.findOne({
      user: req.user._id,
      product: productId,
    })

    if (existingFavourite) {
      return res.status(409).json({
        success: false,
        message: 'Product is already in your favourites',
      })
    }

    const favourite = await Favourite.create({
      user: req.user._id,
      product: productId,
    })

    if (product.seller.toString() !== req.user._id.toString()) {
  try {
    await Notification.create({
      recipient: product.seller,
      sender: req.user._id,
      type: 'new-favourite',
      message: 'Someone has added your product to their favourites.',
      relatedProduct: product._id,
    })
  } catch (notificationError) {
    console.error('Favourite notification error:', notificationError)
  }
}

    res.status(201).json({
      success: true,
      message: 'Product added to favourites successfully',
      favourite,
    })
  } catch (error) {
    console.error('Add favourite error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to add product to favourites',
    })
  }
}


 // Get all favourites belonging to the logged-in user
const getMyFavourites = async (req, res) => {
  try {
    const favourites = await Favourite.find({
      user: req.user._id,
    })
      .populate({
        path: 'product',
        populate: [
          { path: 'seller', select: 'fullName profilePicture' },
          { path: 'category', select: 'name' },
          { path: 'university', select: 'name abbreviation' },
        ],
      })
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: favourites.length,
      favourites,
    })
  } catch (error) {
    console.error('Get favourites error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve favourites',
    })
  }
}


 // Remove a product from favourites
const removeFavourite = async (req, res) => {
  try {
    const favourite = await Favourite.findOne({
      user: req.user._id,
      product: req.params.productId,
    })

    if (!favourite) {
      return res.status(404).json({
        success: false,
        message: 'Favourite not found',
      })
    }

    await favourite.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Product removed from favourites successfully',
    })
  } catch (error) {
    console.error('Remove favourite error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to remove product from favourites',
    })
  }
}

module.exports = {
  addFavourite,
  getMyFavourites,
  removeFavourite,
}