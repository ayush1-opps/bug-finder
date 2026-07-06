import { Router } from 'express';
import { createProject, getProjects, getProjectById, updateProject, deleteProject, addTeamMember, removeTeamMember, updateMilestone } from '../controllers/project.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);
router.post('/:id/team', addTeamMember);
router.delete('/:id/team/:userId', removeTeamMember);
router.put('/:id/milestones', updateMilestone);

export default router;
