import express from 'express';
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject
} from '../controllers/projectController.js';
import { protect } from '../middleware/authMiddleware.js';
import imageUpload from '../middleware/imageUploadMiddleware.js';

const router = express.Router();

// Secure all endpoints below with protect guard
router.use(protect);

router.route('/')
  .get(getProjects)
  .post(imageUpload.array('screenshots', 3), createProject);

router.route('/:id')
  .put(imageUpload.array('screenshots', 3), updateProject)
  .delete(deleteProject);

export default router;
