const uploadToCloudinary = require('../utils/cloudinaryUpload')

// Upload product images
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

// Upload profile picture
const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a profile picture',
      })
    }

    const uploadedImage = await uploadToCloudinary(
      req.file.buffer,
      'campusconnect/profiles'
    )

    res.status(200).json({
      success: true,
      message: 'Profile picture uploaded successfully',
      profilePicture: uploadedImage.secure_url,
      publicId: uploadedImage.public_id,
    })
  } catch (error) {
    console.error('Profile picture upload error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to upload profile picture',
    })
  }
}

module.exports = {
  uploadProductImages,
  uploadProfilePicture,
}