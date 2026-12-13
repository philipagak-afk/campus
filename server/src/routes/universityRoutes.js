
const express = require('express')
const router = express.Router()

const {
  getUniversities,
} = require('../controllers/universityController')

// Get all verified universities
router.get('/', getUniversities)

module.exports = router
