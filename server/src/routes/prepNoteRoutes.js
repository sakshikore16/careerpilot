import express from 'express';
import {
  getPrepNotes,
  createPrepNote,
  updatePrepNote,
  deletePrepNote
} from '../controllers/prepNoteController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Secure all endpoints below with protect guard
router.use(protect);

router.route('/')
  .get(getPrepNotes)
  .post(createPrepNote);

router.route('/:id')
  .put(updatePrepNote)
  .delete(deletePrepNote);

export default router;
