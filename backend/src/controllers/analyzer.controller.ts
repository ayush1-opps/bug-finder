import { Request, Response, NextFunction } from 'express';
import { analyzeWebsite } from '../services/analyzerService';
import { AppError } from '../middleware/errorHandler';

export const analyze = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { url } = req.body;
    if (!url) throw new AppError('URL is required', 400, 'MISSING_URL');

    // Validate URL format
    try {
      new URL(url);
    } catch {
      throw new AppError('Invalid URL format', 400, 'INVALID_URL');
    }

    const result = await analyzeWebsite(url);
    res.json({ message: 'Analysis complete', result });
  } catch (error) { next(error); }
};
