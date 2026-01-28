import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireAdmin } from '../middleware/roleMiddleware.js'
import upload from '../middleware/uploadMiddleware.js'
import {
    createTest,
    getAdminTests,
    getTestSubmissions,
    deleteTest,
    getStudentTests,
    submitTest,
    gradeSubmission
} from '../controllers/testController.js'

const router = express.Router()

// Apply authentication to all test routes
router.use(requireAuth)

// --- Student Routes ---
router.get('/active', getStudentTests)
router.post('/submit/:testId', upload.single('file'), submitTest)

// --- Admin Routes ---
router.post('/admin/create', requireAdmin, upload.single('file'), createTest)
router.get('/admin/list', requireAdmin, getAdminTests)
router.get('/admin/submissions/:testId', requireAdmin, getTestSubmissions)
router.post('/admin/grade/:submissionId', requireAdmin, gradeSubmission)
router.delete('/admin/:id', requireAdmin, deleteTest)

export default router
