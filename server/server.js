
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const connectDB = require('./src/config/db')

const app = express()

app.use(cors({
  origin: 'http://localhost:5173'
}))

app.use(express.json())
const authRoutes = require('./src/routes/authRoutes')

app.use('/api/auth', authRoutes)

// Welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to CampusConnect API'
  })
})

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CampusConnect backend is running successfully'
  })
})

const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()

  app.listen(PORT, () => {
    console.log(`CampusConnect server running on port ${PORT}`)
  })
}

startServer()
