// Authentication Routes

import express from 'express'
import { login, logout, getProfile } from '../controllers/authController.js'
import { submitAccessRequest } from '../controllers/accessRequestController.js'
import { requireAuth } from '../middleware/authMiddleware.js'

const router = express.Router()

// Public routes
router.post('/login', login)
router.post('/logout', logout)
router.post('/request-access', submitAccessRequest)

// Protected routes
router.get('/profile', requireAuth, getProfile)

export default router
