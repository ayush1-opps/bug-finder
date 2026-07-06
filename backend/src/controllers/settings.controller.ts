import { Response, NextFunction } from 'express';
import { Settings } from '../models/Settings';
import { AuthRequest } from '../middleware/auth';

export const getSettings = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    let settings = await Settings.findOne({ user: req.user?._id });
    if (!settings) {
      settings = await Settings.create({ user: req.user?._id });
    }
    res.json({ settings });
  } catch (error) { next(error); }
};

export const updateSettings = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const settings = await Settings.findOneAndUpdate(
      { user: req.user?._id },
      { $set: req.body },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ message: 'Settings updated', settings });
  } catch (error) { next(error); }
};
