import cron from 'node-cron';
import Product from '../models/Product.js';
import { refreshProduct } from '../controllers/productController.js';
import logger from '../utils/logger.js';
import { CRON_PRESETS } from '../config/constants.js';

const cronTelemetry = {
  hourly: null,
  daily: null
};

const runScrapeJob = async ({ label, filter = {} }) => {
  logger.info(`Running ${label} price refresh`);
  const products = await Product.find(filter).sort({ updatedAt: 1 });
  const results = [];
  for (const product of products) {
    try {
      const result = await refreshProduct(product);
      if (result) results.push(result);
    } catch (error) {
      logger.error(`Failed refreshing ${product._id}`, error);
    }
  }
  return { total: products.length, results };
};

export const runHighPriorityJob = async () => {
  const report = await runScrapeJob({ label: 'Hourly high-priority', filter: { isHighPriority: true } });
  cronTelemetry.hourly = new Date();
  return { ...report, lastRunAt: cronTelemetry.hourly };
};

export const runDailySummaryJob = async () => {
  const { total } = await runScrapeJob({ label: 'Daily summary', filter: {} });
  const priceDrops = await Product.countDocuments({ $expr: { $lte: ['$currentPrice', '$targetPrice'] } });
  const fakeSales = await Product.countDocuments({ fakeSaleFlag: true });
  cronTelemetry.daily = new Date();
  return {
    total,
    priceDrops,
    fakeSales,
    lastRunAt: cronTelemetry.daily
  };
};

export const initSchedulers = () => {
  cron.schedule(CRON_PRESETS.hourly, () => runHighPriorityJob());
  cron.schedule(CRON_PRESETS.daily, () => runDailySummaryJob());
  logger.info('Cron jobs scheduled');
};

export const getSchedulerStats = () => ({
  hourlyLastRunAt: cronTelemetry.hourly,
  dailyLastRunAt: cronTelemetry.daily
});


