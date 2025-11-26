import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';

import logger from './utils/logger.js';
import { initSchedulers } from './services/scheduler.js';

dotenv.config();

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectDB();
    initSchedulers();
    app.listen(PORT, () => {
      logger.info(`PriceDropPro API running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Server start failed', error);
    process.exit(1);
  }
};

startServer();
