import { Response, NextFunction } from 'express';
import { Report } from '../models/Report';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { generateBugReport, generateSummaryReport, formatReportAsCsv } from '../services/reportService';
import { parsePagination, createPaginationResult } from '../utils/pagination';

export const createReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { projectId, type } = req.body;

    let reportData;
    switch (type) {
      case 'bug':
        reportData = await generateBugReport(projectId);
        break;
      case 'summary':
        reportData = await generateSummaryReport(projectId);
        break;
      default:
        reportData = await generateSummaryReport(projectId);
    }

    const report = await Report.create({
      title: reportData.title,
      type,
      project: projectId,
      generatedBy: req.user?._id,
      content: {
        summary: reportData.summary,
        details: reportData.details,
        metrics: reportData.metrics,
        recommendations: reportData.recommendations,
      },
    });

    const populated = await Report.findById(report._id).populate('project generatedBy', 'name firstName lastName email');
    res.status(201).json({ message: 'Report generated', report: populated });
  } catch (error) { next(error); }
};

export const getReports = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const pagination = parsePagination(req.query);
    const { project, type } = req.query;
    const filter: any = {};
    if (project) filter.project = project;
    if (type) filter.type = type;

    const total = await Report.countDocuments(filter);
    const reports = await Report.find(filter)
      .populate('project generatedBy', 'name firstName lastName email')
      .sort({ [pagination.sort]: pagination.order === 'asc' ? 1 : -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit);

    res.json(createPaginationResult(reports, total, pagination));
  } catch (error) { next(error); }
};

export const getReportById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const report = await Report.findById(req.params.id).populate('project generatedBy', 'name firstName lastName email');
    if (!report) throw new AppError('Report not found', 404, 'NOT_FOUND');
    res.json({ report });
  } catch (error) { next(error); }
};

export const exportReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) throw new AppError('Report not found', 404, 'NOT_FOUND');
    const { format } = req.query;

    if (format === 'csv') {
      const csv = formatReportAsCsv({
        title: report.title,
        generatedAt: report.createdAt.toISOString(),
        summary: report.content.summary,
        details: report.content.details,
        metrics: report.content.metrics as Record<string, number>,
        recommendations: report.content.recommendations,
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${report.title.replace(/\s+/g, '-')}.csv`);
      res.send(csv);
      return;
    }

    res.json({ report });
  } catch (error) { next(error); }
};

export const deleteReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const report = await Report.findByIdAndDelete(req.params.id);
    if (!report) throw new AppError('Report not found', 404, 'NOT_FOUND');
    res.json({ message: 'Report deleted' });
  } catch (error) { next(error); }
};
