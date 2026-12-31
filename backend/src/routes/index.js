import { Router } from 'express';
import teacherRoutes from './teacherRoutes.js';
import teacherPositionRoutes from './teacherPositionRoutes.js';

const router = Router();
router.use('/teachers', teacherRoutes);
router.use('/teacher-positions', teacherPositionRoutes);

export default router;