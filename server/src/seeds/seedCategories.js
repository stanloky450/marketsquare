import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Category from '../models/Category.js';
import { DEFAULT_CATEGORIES } from '../utils/constants.js';
import { logger } from '../utils/logger.js';

const seedCategories = async () => {
  try {
    await connectDB();

    logger.info('Seeding categories...');

    for (const categoryData of DEFAULT_CATEGORIES) {
      const existing = await Category.findOne({ slug: categoryData.slug });

      if (!existing) {
        await Category.create(categoryData);
        logger.info(`Category created: ${categoryData.name}`);
      } else {
        logger.info(`Category already exists: ${categoryData.name}`);
      }
    }

    logger.info('Categories seeding completed');
  } catch (error) {
    logger.error('Error seeding categories:', error);
    throw error;
  } finally {
    await mongoose.connection.close();
    logger.info('Database connection closed');
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedCategories()
    .then(() => process.exit(0))
    .catch((error) => {
      logger.error('Seed failed:', error);
      process.exit(1);
    });
}

export default seedCategories;
