import { Router } from 'express';
import {
  getPositions,
  createPosition,
  updatePosition,
} from '../controllers/teacherPositionController.js';

const router = Router();
router.get('/', getPositions);
router.post('/', createPosition);
router.put('/:id', updatePosition);

export default router;