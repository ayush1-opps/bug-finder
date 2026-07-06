import { Router } from 'express';
import { getDashboardStats, getProjectAnalytics } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/dashboard', getDashboardStats);
router.get('/project/:projectId', getProjectAnalytics);

export default router;
