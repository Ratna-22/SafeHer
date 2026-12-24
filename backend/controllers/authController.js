
import User from '../models/User.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

// ================= SIGNUP =================

export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'All fields are required'
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: normalizedEmail
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    })

    res.status(201).json({
      message: 'Account created successfully!',
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email
      }
    })

  } catch (error) {
    console.error('Signup Error:', error)

    res.status(500).json({
      message: 'Server error during signup'
    })
  }
}


// ================= LOGIN =================

export const login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({
      email: normalizedEmail
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    )

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d'
      }
    )

    res.status(200).json({
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    })

  } catch (error) {
    console.error('Login Error:', error)

    res.status(500).json({
      message: 'Server error during login'
    })
  }
}


// ================= GET EMERGENCY CONTACTS =================

export const getContacts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('contacts')

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    res.status(200).json({
      contacts: user.contacts
    })

  } catch (error) {
    console.error('Get Contacts Error:', error)

    res.status(500).json({
      message: 'Unable to fetch contacts'
    })
  }
}


// ================= ADD EMERGENCY CONTACT =================

export const addContact = async (req, res) => {
  try {
    const { name, phone } = req.body

    if (!name || !phone) {
      return res.status(400).json({
        message: 'Name and phone are required'
      })
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        message: 'Please enter a valid 10-digit mobile number'
      })
    }

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    user.contacts.push({
      name: name.trim(),
      phone: phone.trim()
    })

    await user.save()

    res.status(201).json({
      message: 'Contact added successfully!',
      contacts: user.contacts
    })

  } catch (error) {
    console.error('Add Contact Error:', error)

    res.status(500).json({
      message: 'Unable to add contact'
    })
  }
}


// ================= DELETE EMERGENCY CONTACT =================

export const deleteContact = async (req, res) => {
  try {
    const { contactId } = req.params

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    const contactExists = user.contacts.id(contactId)

    if (!contactExists) {
      return res.status(404).json({
        message: 'Contact not found'
      })
    }

    user.contacts.pull(contactId)

    await user.save()

    res.status(200).json({
      message: 'Contact deleted successfully!',
      contacts: user.contacts
    })

  } catch (error) {
    console.error('Delete Contact Error:', error)

    res.status(500).json({
      message: 'Unable to delete contact'
    })
  }
}
