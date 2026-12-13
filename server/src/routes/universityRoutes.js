
const express = require('express')
const router = express.Router()

const {
  getUniversities,
  getUniversityById,
} = require('../controllers/universityController')

// Get all verified universities
router.get('/', getUniversities)

// Get a single university
router.get('/:id', getUniversityById)

module.exports = router
