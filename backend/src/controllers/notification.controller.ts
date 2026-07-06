import { Response, NextFunction } from 'express';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const getNotifications = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const notifications = await Notification.find({ recipient: req.user?._id })
      .populate('sender', 'firstName lastName avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await Notification.countDocuments({ recipient: req.user?._id });
    const unreadCount = await Notification.countDocuments({ recipient: req.user?._id, isRead: false });
    res.json({ notifications, total, unreadCount, page, limit });
  } catch (error) { next(error); }
};

export const markAsRead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user?._id },
      { isRead: true },
      { new: true }
    );
    if (!notification) throw new AppError('Notification not found', 404, 'NOT_FOUND');
    res.json({ message: 'Marked as read', notification });
  } catch (error) { next(error); }
};

export const markAllAsRead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await Notification.updateMany({ recipient: req.user?._id, isRead: false }, { isRead: true });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) { next(error); }
};

export const deleteNotification = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user?._id });
    res.json({ message: 'Notification deleted' });
  } catch (error) { next(error); }
};

export const getUnreadCount = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const count = await Notification.countDocuments({ recipient: req.user?._id, isRead: false });
    res.json({ unreadCount: count });
  } catch (error) { next(error); }
};
