import { Router } from 'express';
import { getUsers, getUserById, updateProfile, updateAvatar, changePassword, updateUserRole, toggleUserActive, deleteUser } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { uploadAvatar } from '../middleware/upload';

const router = Router();

router.use(authenticate);

router.get('/', getUsers);
router.get('/:id', getUserById);
router.put('/profile', updateProfile);
router.put('/avatar', uploadAvatar.single('avatar'), updateAvatar);
router.put('/change-password', changePassword);

// Admin only
router.put('/:id/role', authorize('admin'), updateUserRole);
router.put('/:id/toggle-active', authorize('admin'), toggleUserActive);
router.delete('/:id', authorize('admin'), deleteUser);

export default router;
