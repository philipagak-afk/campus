
const uploadToCloudinary = require('../utils/cloudinaryUpload')

const uploadProductImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one image',
      })
    }

    const uploadedImages = await Promise.all(
      req.files.map((file) =>
        uploadToCloudinary(file.buffer)
      )
    )

    const images = uploadedImages.map((image) => ({
      url: image.secure_url,
      publicId: image.public_id,
    }))

    res.status(200).json({
      success: true,
      message: 'Images uploaded successfully',
      count: images.length,
      images,
    })
  } catch (error) {
    console.error('Image upload error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to upload images',
    })
  }
}

module.exports = {
  uploadProductImages,
}
