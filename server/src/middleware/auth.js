import { verifyAccessToken } from '../utils/jwt.js';
import User from '../models/User.js';
import { unauthorizedResponse, forbiddenResponse } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';

/**
 * Authentication middleware - Verify JWT token
 */
export const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return unauthorizedResponse(res, 'No token provided');
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    try {
      // Verify token
      const decoded = verifyAccessToken(token);

      // Find user
      const user = await User.findById(decoded.sub).select('-passwordHash -refreshToken');

      if (!user) {
        return unauthorizedResponse(res, 'User not found');
      }

      // Check if user is active
      if (!user.isActive()) {
        return forbiddenResponse(res, 'Account is not active');
      }

      // Attach user to request
      req.user = user;
      req.userId = user._id;
      req.userRole = user.role;

      // Attach vendor if applicable
      if (user.vendorId) {
        req.vendorId = user.vendorId;
      }

      next();
    } catch (error) {
      logger.error('Token verification failed:', error);
      return unauthorizedResponse(res, 'Invalid or expired token');
    }
  } catch (error) {
    logger.error('Authentication middleware error:', error);
    return unauthorizedResponse(res, 'Authentication failed');
  }
};

/**
 * Optional authentication - Attach user if token is valid, but don't fail if not
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);

      try {
        const decoded = verifyAccessToken(token);
        const user = await User.findById(decoded.sub).select('-passwordHash -refreshToken');

        if (user && user.isActive()) {
          req.user = user;
          req.userId = user._id;
          req.userRole = user.role;

          if (user.vendorId) {
            req.vendorId = user.vendorId;
          }
        }
      } catch (error) {
        // Token is invalid, but we don't fail - just continue without user
        logger.debug('Optional auth - invalid token, continuing without user');
      }
    }

    next();
  } catch (error) {
    logger.error('Optional auth middleware error:', error);
    next(); // Don't fail, just continue
  }
};

export default { authenticate, optionalAuth };
