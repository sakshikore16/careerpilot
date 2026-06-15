import express from 'express';
import {
  analyzeUserResume,
  generateMockInterview,
  submitMockInterviewAnswers,
  getMockInterviewHistory,
  generateUserRoadmap,
  getLatestRoadmap
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Secure all endpoints below with protect guard
router.use(protect);

// 1. Resume Analyzer
router.post('/analyze-resume', analyzeUserResume);

// 2. Mock Interview
router.post('/mock-interview/generate', generateMockInterview);
router.post('/mock-interview/submit', submitMockInterviewAnswers);
router.get('/mock-interview/history', getMockInterviewHistory);

// 3. Career Roadmap
router.post('/roadmap/generate', generateUserRoadmap);
router.get('/roadmap/latest', getLatestRoadmap);

export default router;
