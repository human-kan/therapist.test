import express from 'express';
import { getAIConfig, updateAIConfig, chatWithAI, getChatHistory, getSessions, createSession, getSessionHistory } from '../controllers/aiController.js';
import { requireAdmin, requireStudent } from '../middleware/roleMiddleware.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Admin routes
router.get('/config', requireAuth, requireAdmin, getAIConfig);
router.post('/config', requireAuth, requireAdmin, updateAIConfig);

// Student routes
router.get('/history', requireAuth, requireStudent, getChatHistory); // Legacy
router.get('/sessions', requireAuth, requireStudent, getSessions);
router.post('/sessions', requireAuth, requireStudent, createSession);
router.get('/history/:sessionId', requireAuth, requireStudent, getSessionHistory);
router.post('/chat', requireAuth, requireStudent, chatWithAI);

export default router;
