import express from 'express';
import {
  getDsaProblems,
  createDsaProblem,
  updateDsaProblem,
  deleteDsaProblem,
  getDsaStats
} from '../controllers/dsaController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Secure all endpoints below with protect guard
router.use(protect);

router.route('/stats')
  .get(getDsaStats);

router.route('/')
  .get(getDsaProblems)
  .post(createDsaProblem);

router.route('/:id')
  .put(updateDsaProblem)
  .delete(deleteDsaProblem);

export default router;
