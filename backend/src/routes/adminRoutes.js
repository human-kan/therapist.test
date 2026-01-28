// Admin Routes
// Protected routes accessible only to admin users

import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireAdmin } from '../middleware/roleMiddleware.js'
import {
    createStudent,
    getAllStudents,
    getDashboardStats,
    toggleStudentStatus,
    getAdminLogs,
    getStudentProgressReport
} from '../controllers/adminController.js'
import {
    getAccessRequests,
    approveAccessRequest,
    rejectAccessRequest
} from '../controllers/accessRequestController.js'

const router = express.Router()

// Apply authentication and admin check to all routes
router.use(requireAuth)
router.use(requireAdmin)

// Student Management Routes
router.post('/students', createStudent)
router.get('/students', getAllStudents)
router.patch('/students/:studentId/status', toggleStudentStatus)
router.get('/reports/progress', getStudentProgressReport)

// Dashboard Stats & Logs
router.get('/dashboard', getDashboardStats)
router.get('/logs', getAdminLogs)

// Access Request Management
router.get('/requests', getAccessRequests)
router.post('/requests/:id/approve', approveAccessRequest)
router.post('/requests/:id/reject', rejectAccessRequest)

export default router
