import dotenv from 'dotenv';
import { runDailySummaryJob, runHighPriorityJob } from '../services/scheduler.js';
import { ApiError } from '../utils/errorHandler.js';

dotenv.config();

const { CRON_SECRET = 'pricedrop' } = process.env;

const ensureCronAuth = (req) => {
  const secret = req.headers['x-cron-secret'] || req.query.secret;
  if (!secret || secret !== CRON_SECRET) {
    throw new ApiError(401, 'Invalid cron secret token');
  }
};

export const manualCronRun = async (req, res, next) => {
  try {
    ensureCronAuth(req);
    const mode = (req.query.mode || req.body?.mode || 'daily').toLowerCase();

    if (!['daily', 'hourly'].includes(mode)) {
      throw new ApiError(400, 'mode must be either "daily" or "hourly"');
    }

    const report = mode === 'hourly' ? await runHighPriorityJob() : await runDailySummaryJob();
    res.json({ message: `Cron pipeline executed in ${mode} mode`, report });
  } catch (error) {
    next(error);
  }
};
