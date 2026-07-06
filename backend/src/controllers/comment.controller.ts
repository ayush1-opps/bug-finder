import { Response, NextFunction } from 'express';
import { Comment } from '../models/Comment';
import { Bug } from '../models/Bug';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { notifyBugCommented } from '../services/notificationService';

export const createComment = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { content, bugId, parentComment } = req.body;

    const bug = await Bug.findById(bugId);
    if (!bug) throw new AppError('Bug not found', 404, 'NOT_FOUND');

    const comment = await Comment.create({ content, author: req.user?._id, bug: bugId, parentComment: parentComment || null });
    const populated = await Comment.findById(comment._id).populate('author', 'firstName lastName email avatar');

    // Notify bug reporter and assignee
    if (bug.reporter.toString() !== req.user!._id.toString()) {
      await notifyBugCommented(bug.title, bug.reporter.toString(), req.user!._id.toString(), bug._id.toString());
    }
    if (bug.assignee && bug.assignee.toString() !== req.user!._id.toString() && bug.assignee.toString() !== bug.reporter.toString()) {
      await notifyBugCommented(bug.title, bug.assignee.toString(), req.user!._id.toString(), bug._id.toString());
    }

    res.status(201).json({ message: 'Comment added', comment: populated });
  } catch (error) { next(error); }
};

export const getComments = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { bugId } = req.params;
    const comments = await Comment.find({ bug: bugId }).populate('author', 'firstName lastName email avatar').sort({ createdAt: 1 });
    res.json({ comments });
  } catch (error) { next(error); }
};

export const updateComment = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) throw new AppError('Comment not found', 404, 'NOT_FOUND');
    if (comment.author.toString() !== req.user!._id.toString() && req.user!.role !== 'admin') {
      throw new AppError('Not authorized to edit this comment', 403, 'FORBIDDEN');
    }
    comment.content = req.body.content;
    comment.isEdited = true;
    await comment.save();
    const updated = await Comment.findById(comment._id).populate('author', 'firstName lastName email avatar');
    res.json({ message: 'Comment updated', comment: updated });
  } catch (error) { next(error); }
};

export const deleteComment = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) throw new AppError('Comment not found', 404, 'NOT_FOUND');
    if (comment.author.toString() !== req.user!._id.toString() && req.user!.role !== 'admin') {
      throw new AppError('Not authorized to delete this comment', 403, 'FORBIDDEN');
    }
    await Comment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Comment deleted' });
  } catch (error) { next(error); }
};
