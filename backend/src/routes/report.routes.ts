import { Router } from 'express';
import { createReport, getReports, getReportById, exportReport, deleteReport } from '../controllers/report.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

router.post('/', createReport);
router.get('/', getReports);
router.get('/:id', getReportById);
router.get('/:id/export', exportReport);
router.delete('/:id', deleteReport);

export default router;
