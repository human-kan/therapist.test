import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireAdmin } from '../middleware/roleMiddleware.js'
import {
    askDoubt,
    getStudentDoubts,
    markDoubtAsNotified,
    getAllDoubts,
    answerDoubt,
    uploadDoubtAttachment
} from '../controllers/doubtController.js'
import upload from '../middleware/uploadMiddleware.js'

const router = express.Router()

// Apply authentication to all doubt routes
router.use(requireAuth)

// --- Student Routes ---
router.post('/student/ask', askDoubt)
router.get('/student/history', getStudentDoubts)
router.patch('/student/:doubtId/notified', markDoubtAsNotified)

// --- Admin Routes ---
router.get('/admin/list', requireAdmin, getAllDoubts)
router.post('/admin/:doubtId/answer', requireAdmin, answerDoubt)

// --- Shared Upload Route ---
router.post('/upload', upload.single('file'), uploadDoubtAttachment)

export default router
