import { Router } from 'express';
import { createBug, getBugs, getBugById, updateBug, deleteBug, assignBug, updateBugStatus, exportBugs } from '../controllers/bug.controller';
import { authenticate } from '../middleware/auth';
import { uploadAttachments } from '../middleware/upload';

const router = Router();
router.use(authenticate);

router.post('/', uploadAttachments.array('attachments', 5), createBug);
router.get('/', getBugs);
router.get('/export', exportBugs);
router.get('/:id', getBugById);
router.put('/:id', updateBug);
router.delete('/:id', deleteBug);
router.put('/:id/assign', assignBug);
router.put('/:id/status', updateBugStatus);

export default router;
