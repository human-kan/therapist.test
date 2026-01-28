import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireAdmin } from '../middleware/roleMiddleware.js'
import {
    createAlert,
    getAdminAlerts,
    deleteAlert,
    getStudentAlerts,
    dismissAlert
} from '../controllers/alertController.js'

const router = express.Router()

// Apply authentication to all alert routes
router.use(requireAuth)

// --- Student Routes ---
router.get('/active', getStudentAlerts)
router.post('/dismiss/:alertId', dismissAlert)

// --- Admin Routes ---
router.post('/admin/create', requireAdmin, createAlert)
router.get('/admin/list', requireAdmin, getAdminAlerts)
router.delete('/admin/:id', requireAdmin, deleteAlert)

export default router
