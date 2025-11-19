import mongoose from 'mongoose';
import { config } from '../config/env.js';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import { hashPassword } from '../utils/crypto.js';
import { USER_ROLES, USER_STATUS } from '../utils/constants.js';
import { logger } from '../utils/logger.js';

const seedSuperAdmin = async () => {
  try {
    await connectDB();

    logger.info('Seeding super admin...');

    const { email, password, firstName, lastName, phone } = config.seed.superAdmin;

    // Check if super admin already exists
    const existingSuperAdmin = await User.findOne({ email });

    if (existingSuperAdmin) {
      logger.info('Super admin already exists');
      return;
    }

    // Create super admin
    const passwordHash = await hashPassword(password);

    const superAdmin = await User.create({
      email,
      passwordHash,
      role: USER_ROLES.SUPER_ADMIN,
      status: USER_STATUS.ACTIVE,
      profile: {
        firstName,
        lastName,
        phone,
      },
    });

    logger.info(`Super admin created successfully: ${superAdmin.email}`);
    logger.info(`Email: ${email}`);
    logger.info(`Password: ${password}`);
    logger.info('Please change the password after first login!');
  } catch (error) {
    logger.error('Error seeding super admin:', error);
    throw error;
  } finally {
    await mongoose.connection.close();
    logger.info('Database connection closed');
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedSuperAdmin()
    .then(() => process.exit(0))
    .catch((error) => {
      logger.error('Seed failed:', error);
      process.exit(1);
    });
}

export default seedSuperAdmin;
