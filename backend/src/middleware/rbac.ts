import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { UserRole } from '../models/User';

export const authorize = (...roles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: 'Insufficient permissions. Required role: ' + roles.join(' or ') });
      return;
    }
    next();
  };
};

export const isOwnerOrAdmin = (getOwnerId: (req: AuthRequest) => string | undefined) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required.' });
      return;
    }
    const ownerId = getOwnerId(req);
    if (req.user.role === 'admin' || req.user._id.toString() === ownerId) {
      next();
      return;
    }
    res.status(403).json({ message: 'Access denied. You can only modify your own resources.' });
  };
};
