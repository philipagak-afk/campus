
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


// Get a single university by ID
const getUniversityById = async (req, res) => {
  try {
    const university = await University.findById(req.params.id)

    if (!university || !university.isVerified) {
      return res.status(404).json({
        success: false,
        message: 'University not found',
      })
    }

    res.status(200).json({
      success: true,
      university,
    })
  } catch (error) {
    console.error('Get university error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve university',
    })
  }
}


module.exports = {
  getUniversities,
  getUniversityById,
}
