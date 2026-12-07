import connectDB, { closeDB } from '../config/db.js';
import { seedDatabase } from '../services/seedService.js';
import logger from './logger.js';

const runSeed = async () => {
  try {
    await connectDB();
    await seedDatabase({ clearExisting: true });
    logger.info('Manual database seed completed');
    await closeDB();
    process.exit(0);
  } catch (error) {
    logger.error('Seed error', { error: error.message });
    await closeDB().catch(() => {});
    process.exit(1);
  }
};

runSeed();
