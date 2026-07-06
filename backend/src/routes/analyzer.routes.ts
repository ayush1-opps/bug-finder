import { Router } from 'express';
import { analyze } from '../controllers/analyzer.controller';
import { authenticate } from '../middleware/auth';
import { apiRateLimiter } from '../middleware/rateLimiter';

const router = Router();
router.use(authenticate);

router.post('/', apiRateLimiter, analyze);

export default router;
