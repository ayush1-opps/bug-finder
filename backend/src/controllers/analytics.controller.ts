import { Response, NextFunction } from 'express';
import { Bug } from '../models/Bug';
import { Project } from '../models/Project';
import { User } from '../models/User';
import { ActivityLog } from '../models/ActivityLog';
import { AuthRequest } from '../middleware/auth';

export const getDashboardStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?._id;
    const isAdmin = req.user?.role === 'admin';

    const projectFilter = isAdmin ? {} : { $or: [{ owner: userId }, { team: userId }] };
    const projectIds = (await Project.find(projectFilter).select('_id')).map((p) => p._id);
    const bugFilter = isAdmin ? {} : { project: { $in: projectIds } };

    const [totalProjects, totalBugs, totalUsers, bugsByStatus, bugsByPriority, bugsBySeverity, recentActivity, recentBugs, bugTrend] = await Promise.all([
      Project.countDocuments(projectFilter),
      Bug.countDocuments(bugFilter),
      isAdmin ? User.countDocuments() : Promise.resolve(0),
      Bug.aggregate([{ $match: bugFilter }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Bug.aggregate([{ $match: bugFilter }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Bug.aggregate([{ $match: bugFilter }, { $group: { _id: '$severity', count: { $sum: 1 } } }]),
      ActivityLog.find(isAdmin ? {} : { user: userId }).sort({ createdAt: -1 }).limit(10).populate('user', 'firstName lastName avatar'),
      Bug.find(bugFilter).sort({ createdAt: -1 }).limit(5).populate('reporter assignee project', 'firstName lastName name'),
      Bug.aggregate([
        { $match: { ...bugFilter, createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const statusMap: Record<string, number> = {};
    bugsByStatus.forEach((s) => { statusMap[s._id] = s.count; });
    const priorityMap: Record<string, number> = {};
    bugsByPriority.forEach((p) => { priorityMap[p._id] = p.count; });
    const severityMap: Record<string, number> = {};
    bugsBySeverity.forEach((s) => { severityMap[s._id] = s.count; });

    const openBugs = (statusMap['open'] || 0) + (statusMap['reopened'] || 0);
    const resolvedBugs = (statusMap['resolved'] || 0) + (statusMap['closed'] || 0);
    const resolutionRate = totalBugs > 0 ? Math.round((resolvedBugs / totalBugs) * 100) : 0;

    res.json({
      stats: {
        totalProjects, totalBugs, totalUsers, openBugs, resolvedBugs,
        inProgressBugs: statusMap['in-progress'] || 0,
        criticalBugs: priorityMap['critical'] || 0,
        resolutionRate,
        performanceScore: 85,
        accessibilityScore: 78,
        seoScore: 92,
      },
      bugsByStatus: statusMap,
      bugsByPriority: priorityMap,
      bugsBySeverity: severityMap,
      recentActivity,
      recentBugs,
      bugTrend,
    });
  } catch (error) { next(error); }
};

export const getProjectAnalytics = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { projectId } = req.params;
    const bugs = await Bug.find({ project: projectId });

    const categoryDistribution = await Bug.aggregate([
      { $match: { project: require('mongoose').Types.ObjectId.createFromHexString(projectId) } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const monthlyTrend = await Bug.aggregate([
      { $match: { project: require('mongoose').Types.ObjectId.createFromHexString(projectId) } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, created: { $sum: 1 }, resolved: { $sum: { $cond: [{ $in: ['$status', ['resolved', 'closed']] }, 1, 0] } } } },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]);

    res.json({ totalBugs: bugs.length, categoryDistribution, monthlyTrend });
  } catch (error) { next(error); }
};
