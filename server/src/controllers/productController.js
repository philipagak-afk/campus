
const Product = require('../models/Product')
require('../models/Category')
require('../models/User')
require('../models/University')
const Notification = require('../models/Notification')
const Favourite = require('../models/Favourite')
const cloudinary = require('../config/cloudinary')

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
      images: Array.isArray(images) ? images : [],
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

// Get all available products
const getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      page = 1,
      limit = 10,
    } = req.query

    const currentPage = Math.max(1, parseInt(page, 10) || 1)
    const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 10))
    const skip = (currentPage - 1) * pageSize

    const filter = {
      status: 'available',
    }

    if (category) {
      filter.category = category
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {}

      if (minPrice !== undefined) {
        filter.price.$gte = Number(minPrice)
      }

      if (maxPrice !== undefined) {
        filter.price.$lte = Number(maxPrice)
      }
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ]
    }

    const totalProducts = await Product.countDocuments(filter)

    const products = await Product.find(filter)
      .populate('seller', 'fullName email')
      .populate('category', 'name')
      .populate('university', 'name abbreviation')
      .sort(
        sort === 'price-asc'
          ? { price: 1 }
          : sort === 'price-desc'
            ? { price: -1 }
            : { createdAt: -1 }
      )
      .skip(skip)
      .limit(pageSize)

    const totalPages = Math.ceil(totalProducts / pageSize)

    res.status(200).json({
      success: true,
      count: products.length,
      totalProducts,
      currentPage,
      totalPages,
      pageSize,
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
      status,
    } = req.body

    if (
      price !== undefined &&
      (
        price === null ||
        price === '' ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid price',
      })
    }

    const validStatuses = ['available', 'sold', 'hidden']

    if (status !== undefined && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid product status',
      })
    }

    // Validate the images array
    if (images !== undefined) {
      if (
        !Array.isArray(images) ||
        images.some(
          (image) =>
            !image ||
            typeof image.url !== 'string' ||
            typeof image.publicId !== 'string'
        )
      ) {
        return res.status(400).json({
          success: false,
          message: 'Please provide valid product images',
        })
      }
    }

    const wasAvailable = product.status === 'available'

    // Keep track of existing images
    const oldImages = product.images.map((image) => ({
      url: image.url,
      publicId: image.publicId,
    }))

    if (title !== undefined) product.title = title
    if (description !== undefined) product.description = description
    if (price !== undefined) product.price = Number(price)
    if (condition !== undefined) product.condition = condition
    if (category !== undefined) product.category = category
    if (location !== undefined) product.location = location
    if (images !== undefined) product.images = images
    if (status !== undefined) product.status = status

    await product.save()

    // Delete images that are no longer attached to the product
    if (images !== undefined) {
      const newPublicIds = new Set(
        images.map((image) => image.publicId)
      )

      const removedImages = oldImages.filter(
        (image) => !newPublicIds.has(image.publicId)
      )

      for (const image of removedImages) {
        try {
          await cloudinary.uploader.destroy(image.publicId)
        } catch (error) {
          console.error(
            'Cloudinary image deletion error:',
            error.message
          )
        }
      }
    }

    // Create notifications when a product is marked as sold
    if (wasAvailable && status === 'sold') {
      try {
        const favourites = await Favourite.find({
          product: product._id,
          user: { $ne: req.user._id },
        })

        const notifications = favourites.map((favourite) => ({
          recipient: favourite.user,
          sender: req.user._id,
          type: 'listing-sold',
          message: `The listing "${product.title}" has been marked as sold.`,
          relatedProduct: product._id,
        }))

        if (notifications.length > 0) {
          await Notification.insertMany(notifications)
        }
      } catch (notificationError) {
        console.error('Sold notification error:', notificationError)
      }
    }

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

// Delete a product listing (seller only)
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

    // Delete product images from Cloudinary
    for (const image of product.images) {
      if (image.publicId) {
        try {
          await cloudinary.uploader.destroy(image.publicId)
        } catch (error) {
          console.error('Cloudinary image deletion error:', error.message)
        }
      }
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

// Delete a product listing (admin only)
const deleteProductAdmin = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    // Delete product images from Cloudinary
    for (const image of product.images) {
      if (image.publicId) {
        try {
          await cloudinary.uploader.destroy(image.publicId)
        } catch (error) {
          console.error(
            'Admin Cloudinary image deletion error:',
            error.message
          )
        }
      }
    }

    // Delete product from MongoDB
    await product.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Product listing permanently deleted by administrator',
    })
  } catch (error) {
    console.error('Admin delete product error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to delete product listing',
    })
  }
}

// Get all product listings (Admin only)
const getAllProductsAdmin = async (req, res) => {
  try {
    const {
      search,
      status,
      category,
      page = 1,
      limit = 10,
    } = req.query

    const currentPage = Math.max(1, parseInt(page, 10) || 1)
    const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 10))
    const skip = (currentPage - 1) * pageSize

    const filter = {}

    // Filter by listing status
    const validStatuses = ['available', 'sold', 'hidden']

    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid product status.',
        })
      }

      filter.status = status
    }

    // Filter by category
    if (category) {
      filter.category = category
    }

    // Search product titles and descriptions
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ]
    }

    const totalProducts = await Product.countDocuments(filter)

    const products = await Product.find(filter)
      .populate('seller', 'fullName email')
      .populate('category', 'name')
      .populate('university', 'name abbreviation')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)

    res.status(200).json({
      success: true,
      count: products.length,
      totalProducts,
      currentPage,
      totalPages: Math.ceil(totalProducts / pageSize),
      pageSize,
      products,
    })
  } catch (error) {
    console.error('Admin get products error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve product listings.',
    })
  }
}

module.exports = {
  createProduct,
  getProducts,
  getAllProductsAdmin,
  getProductById,
  updateProduct,
  deleteProduct,
  deleteProductAdmin,
}
