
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


// Create a new university (admin only)
const createUniversity = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only administrators can create universities',
      })
    }

    const {
      name,
      abbreviation,
      location,
      type,
      website,
      logo,
    } = req.body

    // Check required fields
    if (!name || !name.trim() || !location || !location.trim()) {
      return res.status(400).json({
        success: false,
        message: 'University name and location are required',
      })
    }

    // Check whether the university already exists
    const existingUniversity = await University.findOne({
      name: name.trim(),
    })

    if (existingUniversity) {
      return res.status(409).json({
        success: false,
        message: 'University already exists',
      })
    }

    const university = await University.create({
      name: name.trim(),
      abbreviation,
      location: location.trim(),
      type,
      website,
      logo,
      isVerified: true,
    })

    res.status(201).json({
      success: true,
      message: 'University created successfully',
      university,
    })
  } catch (error) {
    console.error('Create university error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to create university',
    })
  }
}


 // Update an existing university (admin only)
const updateUniversity = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only administrators can update universities',
      })
    }

    const university = await University.findById(req.params.id)

    if (!university) {
      return res.status(404).json({
        success: false,
        message: 'University not found',
      })
    }

    const {
      name,
      abbreviation,
      location,
      type,
      website,
      logo,
      isVerified,
    } = req.body

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'University name cannot be empty',
        })
      }

      const existingUniversity = await University.findOne({
        name: name.trim(),
        _id: { $ne: university._id },
      })

      if (existingUniversity) {
        return res.status(409).json({
          success: false,
          message: 'Another university already uses this name',
        })
      }

      university.name = name.trim()
    }

    if (abbreviation !== undefined) university.abbreviation = abbreviation
    if (location !== undefined) university.location = location
    if (type !== undefined) university.type = type
    if (website !== undefined) university.website = website
    if (logo !== undefined) university.logo = logo
    if (isVerified !== undefined) university.isVerified = isVerified

    await university.save()

    res.status(200).json({
      success: true,
      message: 'University updated successfully',
      university,
    })
  } catch (error) {
    console.error('Update university error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to update university',
    })
  }
}


// Deactivate a university (admin only)
const deleteUniversity = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only administrators can deactivate universities',
      })
    }

    const university = await University.findById(req.params.id)

    if (!university) {
      return res.status(404).json({
        success: false,
        message: 'University not found',
      })
    }

    if (!university.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'University is already deactivated',
      })
    }

    university.isVerified = false

    await university.save()

    res.status(200).json({
      success: true,
      message: 'University deactivated successfully',
      university,
    })
  } catch (error) {
    console.error('Deactivate university error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to deactivate university',
    })
  }
}

// Get all universities for admin management
const getAllUniversitiesAdmin = async (req, res) => {
  try {
    const universities = await University.find().sort({ name: 1 })

    res.status(200).json({
      success: true,
      count: universities.length,
      universities,
    })
  } catch (error) {
    console.error('Get all universities error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve universities',
    })
  }
}


module.exports = {
  getUniversities,
  getUniversityById,
  getAllUniversitiesAdmin,
  createUniversity,
  updateUniversity,
  deleteUniversity,
}