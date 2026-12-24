
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/authRoutes.js'
import aiRoutes from './routes/aiRoutes.js'

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/ai', aiRoutes)

// Home route
app.get('/', (req, res) => {
  res.send('SafeHer Backend is Running! 💗')
})

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected Successfully!')

    const PORT = process.env.PORT || 5000

    app.listen(PORT, () => {
      console.log(`SafeHer Server running on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.error('MongoDB Connection Failed:', error.message)
  })
