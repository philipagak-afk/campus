
const University = require('../models/University')

// Get all verified universities
const getUniversities = async (req, res) => {
  try {
    const universities = await University.find({
      isVerified: true,
    }).sort({ name: 1 })

    res.status(200).json({
      success: true,
      count: universities.length,
      universities,
    })
  } catch (error) {
    console.error('Get universities error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve universities',
    })
  }
}

module.exports = {
  getUniversities,
}
