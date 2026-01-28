import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireAdmin } from '../middleware/roleMiddleware.js'
import {
    createCourse,
    getCourses,
    createModule,
    getModules,
    createTopic,
    updateItem,
    deleteItem,
    uploadContent,
    addContentUrl
} from '../controllers/contentController.js'
import upload from '../middleware/uploadMiddleware.js'

const router = express.Router()

// All routes require Admin privileges
router.use(requireAuth)
router.use(requireAdmin)

// Course Routes
router.post('/courses', createCourse)
router.get('/courses', getCourses)

// Module Routes
router.post('/courses/:courseId/modules', createModule)
router.get('/courses/:courseId/modules', getModules)

// Topic Routes
router.post('/modules/:moduleId/topics', createTopic)

// Upload Route (Container files)
router.post('/topics/:topicId/upload', upload.single('file'), uploadContent)

// Link Route (YouTube etc)
router.post('/topics/:topicId/url', addContentUrl)

// General Update (Rename)
router.patch('/:type/:id', updateItem)

// General Delete (e.g., /api/content/courses/123 or /api/content/topics/456)
router.delete('/:type/:id', deleteItem)

export default router
