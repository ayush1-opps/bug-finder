import { Response, NextFunction } from 'express';
import { Project } from '../models/Project';
import { Bug } from '../models/Bug';
import { ActivityLog } from '../models/ActivityLog';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { parsePagination, createPaginationResult } from '../utils/pagination';
import { notifyProjectInvite } from '../services/notificationService';

export const createProject = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const projectData = { ...req.body, owner: req.user?._id, team: [req.user?._id, ...(req.body.team || [])] };
    const project = await Project.create(projectData);
    const populated = await Project.findById(project._id).populate('owner team', 'firstName lastName email avatar role');

    await ActivityLog.create({ user: req.user?._id, action: 'create_project', entityType: 'project', entityId: project._id, details: `Created project: ${project.name}`, ipAddress: req.ip || '' });
    res.status(201).json({ message: 'Project created', project: populated });
  } catch (error) { next(error); }
};

export const getProjects = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const pagination = parsePagination(req.query);
    const { search, status, priority } = req.query;

    const filter: any = {};
    if (req.user?.role !== 'admin') {
      filter.$or = [{ owner: req.user?._id }, { team: req.user?._id }];
    }
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const total = await Project.countDocuments(filter);
    const projects = await Project.find(filter)
      .populate('owner team', 'firstName lastName email avatar role')
      .sort({ [pagination.sort]: pagination.order === 'asc' ? 1 : -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit);

    // Add bug counts for each project
    const projectsWithCounts = await Promise.all(
      projects.map(async (p) => {
        const bugCounts = await Bug.aggregate([
          { $match: { project: p._id } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]);
        const counts: Record<string, number> = {};
        bugCounts.forEach((c) => { counts[c._id] = c.count; });
        return { ...p.toObject(), bugCounts: counts, totalBugs: Object.values(counts).reduce((a: number, b: number) => a + b, 0) };
      })
    );

    res.json(createPaginationResult(projectsWithCounts, total, pagination));
  } catch (error) { next(error); }
};

export const getProjectById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const project = await Project.findById(req.params.id).populate('owner team', 'firstName lastName email avatar role');
    if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');

    const bugCounts = await Bug.aggregate([
      { $match: { project: project._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const counts: Record<string, number> = {};
    bugCounts.forEach((c) => { counts[c._id] = c.count; });

    const recentBugs = await Bug.find({ project: project._id }).sort({ createdAt: -1 }).limit(5).populate('reporter assignee', 'firstName lastName');

    res.json({ project: { ...project.toObject(), bugCounts: counts, totalBugs: Object.values(counts).reduce((a: number, b: number) => a + b, 0), recentBugs } });
  } catch (error) { next(error); }
};

export const updateProject = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('owner team', 'firstName lastName email avatar role');
    if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');
    await ActivityLog.create({ user: req.user?._id, action: 'update_project', entityType: 'project', entityId: project._id, details: `Updated project: ${project.name}`, ipAddress: req.ip || '' });
    res.json({ message: 'Project updated', project });
  } catch (error) { next(error); }
};

export const deleteProject = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');
    await Bug.deleteMany({ project: project._id });
    await ActivityLog.create({ user: req.user?._id, action: 'delete_project', entityType: 'project', entityId: project._id, details: `Deleted project: ${project.name}`, ipAddress: req.ip || '' });
    res.json({ message: 'Project and associated bugs deleted' });
  } catch (error) { next(error); }
};

export const addTeamMember = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');

    if (project.team.some((id) => id.toString() === userId)) {
      throw new AppError('User is already a team member', 400, 'ALREADY_MEMBER');
    }

    project.team.push(userId);
    await project.save();
    await notifyProjectInvite(project.name, userId, req.user!._id.toString(), project._id.toString());

    const updated = await Project.findById(project._id).populate('owner team', 'firstName lastName email avatar role');
    res.json({ message: 'Team member added', project: updated });
  } catch (error) { next(error); }
};

export const removeTeamMember = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');

    project.team = project.team.filter((id) => id.toString() !== req.params.userId);
    await project.save();

    const updated = await Project.findById(project._id).populate('owner team', 'firstName lastName email avatar role');
    res.json({ message: 'Team member removed', project: updated });
  } catch (error) { next(error); }
};

export const updateMilestone = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');

    const { action, milestone, milestoneIndex } = req.body;

    if (action === 'add') {
      project.milestones.push(milestone);
    } else if (action === 'update' && milestoneIndex !== undefined) {
      project.milestones[milestoneIndex] = { ...project.milestones[milestoneIndex], ...milestone };
    } else if (action === 'delete' && milestoneIndex !== undefined) {
      project.milestones.splice(milestoneIndex, 1);
    } else if (action === 'toggle' && milestoneIndex !== undefined) {
      project.milestones[milestoneIndex].completed = !project.milestones[milestoneIndex].completed;
    }

    // Recalculate progress based on milestones
    if (project.milestones.length > 0) {
      const completed = project.milestones.filter((m) => m.completed).length;
      project.progress = Math.round((completed / project.milestones.length) * 100);
    }

    await project.save();
    const updated = await Project.findById(project._id).populate('owner team', 'firstName lastName email avatar role');
    res.json({ message: 'Milestone updated', project: updated });
  } catch (error) { next(error); }
};
