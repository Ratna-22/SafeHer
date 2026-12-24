
import express from 'express'

import {
  signup,
  login,
  getContacts,
  addContact,
  deleteContact
} from '../controllers/authController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// Authentication routes
router.post('/signup', signup)
router.post('/login', login)

// Emergency contacts routes (JWT protected)
router.get('/contacts', protect, getContacts)
router.post('/contacts', protect, addContact)
router.delete('/contacts/:contactId', protect, deleteContact)

// Profile route
router.get('/profile', protect, (req, res) => {
  res.status(200).json({
    message: 'Authenticated successfully!',
    user: req.user
  })
})

export default router
