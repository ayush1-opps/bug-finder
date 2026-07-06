import { Bug } from '../models/Bug';
import { Project } from '../models/Project';
import { logger } from '../config/logger';

interface ReportData {
  title: string;
  generatedAt: string;
  summary: string;
  details: Record<string, unknown>;
  metrics: Record<string, number>;
  recommendations: string[];
}

export const generateBugReport = async (projectId: string): Promise<ReportData> => {
  const bugs = await Bug.find({ project: projectId }).populate('reporter assignee', 'firstName lastName email');
  const project = await Project.findById(projectId);

  const statusCounts = { open: 0, 'in-progress': 0, resolved: 0, closed: 0, reopened: 0 };
  const priorityCounts = { low: 0, medium: 0, high: 0, critical: 0 };
  const severityCounts = { minor: 0, major: 0, critical: 0, blocker: 0 };

  bugs.forEach((bug) => {
    statusCounts[bug.status]++;
    priorityCounts[bug.priority]++;
    severityCounts[bug.severity]++;
  });

  const resolvedBugs = bugs.filter((b) => b.status === 'resolved' || b.status === 'closed');
  const avgResolutionTime = resolvedBugs.length > 0
    ? resolvedBugs.reduce((sum, b) => {
        const resolved = b.resolvedAt || b.updatedAt;
        return sum + (resolved.getTime() - b.createdAt.getTime());
      }, 0) / resolvedBugs.length / (1000 * 60 * 60)
    : 0;

  const recommendations: string[] = [];
  if (priorityCounts.critical > 0) recommendations.push(`Address ${priorityCounts.critical} critical priority bugs immediately`);
  if (statusCounts.open > 10) recommendations.push('Consider triaging the large number of open bugs');
  if (avgResolutionTime > 72) recommendations.push('Average resolution time is high; consider allocating more resources');

  return {
    title: `Bug Report - ${project?.name || 'Project'}`,
    generatedAt: new Date().toISOString(),
    summary: `Total bugs: ${bugs.length}. Open: ${statusCounts.open}, In Progress: ${statusCounts['in-progress']}, Resolved: ${statusCounts.resolved}, Closed: ${statusCounts.closed}.`,
    details: { bugs: bugs.map((b) => ({ id: b._id, title: b.title, status: b.status, priority: b.priority, severity: b.severity, assignee: b.assignee })), statusCounts, priorityCounts, severityCounts },
    metrics: { totalBugs: bugs.length, openBugs: statusCounts.open, resolvedBugs: resolvedBugs.length, avgResolutionHours: Math.round(avgResolutionTime * 10) / 10, criticalBugs: priorityCounts.critical },
    recommendations,
  };
};

export const generateSummaryReport = async (projectId: string): Promise<ReportData> => {
  const project = await Project.findById(projectId).populate('team', 'firstName lastName email role');
  const bugs = await Bug.find({ project: projectId });

  const totalBugs = bugs.length;
  const openBugs = bugs.filter((b) => b.status === 'open' || b.status === 'reopened').length;
  const resolvedBugs = bugs.filter((b) => b.status === 'resolved' || b.status === 'closed').length;
  const criticalBugs = bugs.filter((b) => b.priority === 'critical').length;

  return {
    title: `Summary Report - ${project?.name || 'Project'}`,
    generatedAt: new Date().toISOString(),
    summary: `Project "${project?.name}" has ${totalBugs} total bugs. Progress: ${project?.progress || 0}%. Team size: ${project?.team?.length || 0}.`,
    details: {
      project: { name: project?.name, status: project?.status, progress: project?.progress, teamSize: project?.team?.length || 0 },
      bugSummary: { total: totalBugs, open: openBugs, resolved: resolvedBugs, critical: criticalBugs },
      milestones: project?.milestones || [],
    },
    metrics: { totalBugs, openBugs, resolvedBugs, criticalBugs, progress: project?.progress || 0, teamSize: project?.team?.length || 0 },
    recommendations: [
      resolvedBugs < totalBugs * 0.5 ? 'More than half the bugs are unresolved; increase bug-fixing velocity' : 'Good progress on bug resolution',
      criticalBugs > 0 ? `${criticalBugs} critical bugs need immediate attention` : 'No critical bugs — great job!',
    ],
  };
};

export const formatReportAsCsv = (data: ReportData): string => {
  let csv = 'Metric,Value\n';
  Object.entries(data.metrics).forEach(([key, value]) => {
    csv += `${key},${value}\n`;
  });
  csv += `\nRecommendations\n`;
  data.recommendations.forEach((r) => {
    csv += `"${r}"\n`;
  });
  return csv;
};
