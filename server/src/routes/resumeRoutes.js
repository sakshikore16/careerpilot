import express from 'express';
import {
  getResumes,
  uploadResume,
  deleteResume,
  setPrimaryResume
} from '../controllers/resumeController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Secure all endpoints below with protect guard
router.use(protect);

router.route('/')
  .get(getResumes);

router.route('/upload')
  .post(upload.single('file'), uploadResume);

router.route('/:id')
  .delete(deleteResume);

router.route('/:id/primary')
  .put(setPrimaryResume);

export default router;
