// Student Routes
// Protected routes accessible only to student users

import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireStudent } from '../middleware/roleMiddleware.js'

const router = express.Router()

// All student routes require authentication AND student role
router.use(requireAuth)
router.use(requireStudent)

// Student Content Routes
import { getStudentCourses, getStudentCourseContent, getDashboardData, updateProgress, logStudyTime } from '../controllers/studentController.js'

// Dashboard Overview
router.get('/dashboard', getDashboardData)

// Courses
router.get('/courses', getStudentCourses)
router.get('/courses/:courseId', getStudentCourseContent)

// Progress Tracking
router.post('/progress', updateProgress)

// Study Time Tracking
router.post('/heartbeat', logStudyTime)

// More student routes will be added in Step 8:
// - View courses, modules, topics
// - Stream videos
// - View PDFs

// Upload Route
import multer from 'multer'
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } }) // 5MB limit
import { uploadDoubtFile } from '../controllers/studentController.js'

router.post('/upload', upload.single('file'), uploadDoubtFile)

export default router
