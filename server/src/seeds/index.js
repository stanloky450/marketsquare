import seedSuperAdmin from './seedSuperAdmin.js';
import seedCategories from './seedCategories.js';
import { logger } from '../utils/logger.js';
import Setting from '../models/Setting.js';
import { connectDB } from '../config/db.js';
import mongoose from 'mongoose';

const runAllSeeds = async () => {
  try {
    logger.info('Starting database seeding...');

    await connectDB();

    // Seed super admin
    await seedSuperAdmin();

    // Seed categories
    await seedCategories();

    // Initialize default settings
    logger.info('Initializing default settings...');
    await Setting.initializeDefaults();
    logger.info('Default settings initialized');

    logger.info('All seeding completed successfully!');
  } catch (error) {
    logger.error('Seeding failed:', error);
    throw error;
  } finally {
    await mongoose.connection.close();
    logger.info('Database connection closed');
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllSeeds()
    .then(() => {
      logger.info('Seeding process completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Seeding process failed:', error);
      process.exit(1);
    });
}

export default runAllSeeds;
