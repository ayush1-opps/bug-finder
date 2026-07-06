import { Response, NextFunction } from 'express';
import { Bug } from '../models/Bug';
import { ActivityLog } from '../models/ActivityLog';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { parsePagination, createPaginationResult } from '../utils/pagination';
import { notifyBugAssigned, notifyBugUpdated } from '../services/notificationService';

export const createBug = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const bugData = { ...req.body, reporter: req.user?._id };

    if (req.files && Array.isArray(req.files)) {
      bugData.attachments = req.files.map((f: Express.Multer.File) => ({
        filename: f.filename, originalName: f.originalname, mimetype: f.mimetype, size: f.size, url: `/uploads/attachments/${f.filename}`,
      }));
    }

    const bug = await Bug.create(bugData);
    const populated = await Bug.findById(bug._id).populate('reporter assignee project', 'firstName lastName email name');

    await ActivityLog.create({ user: req.user?._id, action: 'create_bug', entityType: 'bug', entityId: bug._id, details: `Created bug: ${bug.title}`, ipAddress: req.ip || '' });

    if (bug.assignee) {
      await notifyBugAssigned(bug.title, bug.assignee.toString(), req.user!._id.toString(), bug._id.toString());
    }

    res.status(201).json({ message: 'Bug created', bug: populated });
  } catch (error) { next(error); }
};

export const getBugs = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const pagination = parsePagination(req.query);
    const { search, status, priority, severity, category, project, assignee, reporter, label } = req.query;

    const filter: any = {};
    if (search) filter.$or = [{ title: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }];
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (severity) filter.severity = severity;
    if (category) filter.category = category;
    if (project) filter.project = project;
    if (assignee) filter.assignee = assignee;
    if (reporter) filter.reporter = reporter;
    if (label) filter.labels = { $in: [label] };

    const total = await Bug.countDocuments(filter);
    const bugs = await Bug.find(filter)
      .populate('reporter assignee project', 'firstName lastName email name')
      .sort({ [pagination.sort]: pagination.order === 'asc' ? 1 : -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit);

    res.json(createPaginationResult(bugs, total, pagination));
  } catch (error) { next(error); }
};

export const getBugById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const bug = await Bug.findById(req.params.id)
      .populate('reporter assignee project', 'firstName lastName email name avatar')
      .populate('history.changedBy', 'firstName lastName');
    if (!bug) throw new AppError('Bug not found', 404, 'NOT_FOUND');
    res.json({ bug });
  } catch (error) { next(error); }
};

export const updateBug = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const bug = await Bug.findById(req.params.id);
    if (!bug) throw new AppError('Bug not found', 404, 'NOT_FOUND');

    const changes: any[] = [];
    const updateFields = ['title', 'description', 'stepsToReproduce', 'expectedBehavior', 'actualBehavior', 'status', 'priority', 'severity', 'category', 'assignee', 'labels', 'dueDate'];

    updateFields.forEach((field) => {
      if (req.body[field] !== undefined && String(req.body[field]) !== String((bug as any)[field])) {
        changes.push({ field, oldValue: String((bug as any)[field]), newValue: String(req.body[field]), changedBy: req.user?._id, changedAt: new Date() });
        (bug as any)[field] = req.body[field];
      }
    });

    if (req.body.status === 'resolved' || req.body.status === 'closed') {
      bug.resolvedAt = new Date();
    }

    bug.history.push(...changes);
    await bug.save();

    const updated = await Bug.findById(bug._id).populate('reporter assignee project', 'firstName lastName email name');

    if (changes.length > 0 && bug.assignee && bug.assignee.toString() !== req.user?._id.toString()) {
      await notifyBugUpdated(bug.title, bug.assignee.toString(), req.user!._id.toString(), bug._id.toString());
    }

    await ActivityLog.create({ user: req.user?._id, action: 'update_bug', entityType: 'bug', entityId: bug._id, details: `Updated bug: ${bug.title}. Changed: ${changes.map((c) => c.field).join(', ')}`, ipAddress: req.ip || '' });

    res.json({ message: 'Bug updated', bug: updated });
  } catch (error) { next(error); }
};

export const deleteBug = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const bug = await Bug.findByIdAndDelete(req.params.id);
    if (!bug) throw new AppError('Bug not found', 404, 'NOT_FOUND');
    await ActivityLog.create({ user: req.user?._id, action: 'delete_bug', entityType: 'bug', entityId: bug._id, details: `Deleted bug: ${bug.title}`, ipAddress: req.ip || '' });
    res.json({ message: 'Bug deleted' });
  } catch (error) { next(error); }
};

export const assignBug = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { assigneeId } = req.body;
    const bug = await Bug.findById(req.params.id);
    if (!bug) throw new AppError('Bug not found', 404, 'NOT_FOUND');

    const oldAssignee = bug.assignee?.toString() || 'None';
    bug.assignee = assigneeId;
    bug.history.push({ field: 'assignee', oldValue: oldAssignee, newValue: assigneeId, changedBy: req.user!._id, changedAt: new Date() });
    await bug.save();

    if (assigneeId) {
      await notifyBugAssigned(bug.title, assigneeId, req.user!._id.toString(), bug._id.toString());
    }

    const updated = await Bug.findById(bug._id).populate('reporter assignee project', 'firstName lastName email name');
    res.json({ message: 'Bug assigned', bug: updated });
  } catch (error) { next(error); }
};

export const updateBugStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = req.body;
    const bug = await Bug.findById(req.params.id);
    if (!bug) throw new AppError('Bug not found', 404, 'NOT_FOUND');

    bug.history.push({ field: 'status', oldValue: bug.status, newValue: status, changedBy: req.user!._id, changedAt: new Date() });
    bug.status = status;
    if (status === 'resolved' || status === 'closed') bug.resolvedAt = new Date();
    await bug.save();

    const updated = await Bug.findById(bug._id).populate('reporter assignee project', 'firstName lastName email name');
    res.json({ message: 'Status updated', bug: updated });
  } catch (error) { next(error); }
};

export const exportBugs = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { project, format } = req.query;
    const filter: any = {};
    if (project) filter.project = project;

    const bugs = await Bug.find(filter).populate('reporter assignee project', 'firstName lastName email name');

    if (format === 'csv') {
      let csv = 'ID,Title,Status,Priority,Severity,Category,Reporter,Assignee,Created,Updated\n';
      bugs.forEach((b) => {
        csv += `${b._id},"${b.title}",${b.status},${b.priority},${b.severity},${b.category},"${(b.reporter as any)?.firstName || ''} ${(b.reporter as any)?.lastName || ''}","${(b.assignee as any)?.firstName || ''} ${(b.assignee as any)?.lastName || ''}",${b.createdAt.toISOString()},${b.updatedAt.toISOString()}\n`;
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=bugs-export.csv');
      res.send(csv);
      return;
    }

    res.json({ bugs });
  } catch (error) { next(error); }
};
