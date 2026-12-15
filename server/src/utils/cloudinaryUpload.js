
const cloudinary = require('../config/cloudinary')
const streamifier = require('streamifier')

const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'campusconnect/products',
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          return reject(error)
        }

        resolve(result)
      }
    )

    streamifier.createReadStream(fileBuffer).pipe(uploadStream)
  })
}

module.exports = uploadToCloudinary
