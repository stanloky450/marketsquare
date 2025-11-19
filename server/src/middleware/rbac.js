import { USER_ROLES } from '../utils/constants.js';
import { forbiddenResponse, unauthorizedResponse } from '../utils/apiResponse.js';
import AdminAssignment from '../models/AdminAssignment.js';
import { logger } from '../utils/logger.js';

/**
 * Role-based access control middleware
 * @param {...string} allowedRoles - Roles that are allowed to access the route
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return unauthorizedResponse(res, 'Authentication required');
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn(
        `Access denied for user ${req.user._id} with role ${req.user.role}. Required: ${allowedRoles.join(', ')}`
      );
      return forbiddenResponse(
        res,
        'You do not have permission to access this resource'
      );
    }

    next();
  };
};

/**
 * Check if user is super admin
 */
export const isSuperAdmin = (req, res, next) => {
  return authorize(USER_ROLES.SUPER_ADMIN)(req, res, next);
};

/**
 * Check if user is admin or super admin
 */
export const isAdmin = (req, res, next) => {
  return authorize(USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN)(req, res, next);
};

/**
 * Check if user is vendor
 */
export const isVendor = (req, res, next) => {
  return authorize(USER_ROLES.VENDOR)(req, res, next);
};

/**
 * Check if user is vendor owner or admin
 */
export const isVendorOwnerOrAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return unauthorizedResponse(res, 'Authentication required');
    }

    const { role } = req.user;
    const vendorId = req.params.vendorId || req.params.id;

    // Super admin has access to everything
    if (role === USER_ROLES.SUPER_ADMIN) {
      return next();
    }

    // Admin needs to be assigned to the vendor
    if (role === USER_ROLES.ADMIN) {
      const isAssigned = await AdminAssignment.isAssigned(req.user._id, vendorId);

      if (!isAssigned) {
        return forbiddenResponse(res, 'You are not assigned to this vendor');
      }

      return next();
    }

    // Vendor needs to own the vendor account
    if (role === USER_ROLES.VENDOR) {
      if (req.vendorId?.toString() !== vendorId?.toString()) {
        return forbiddenResponse(res, 'You can only access your own vendor account');
      }

      return next();
    }

    return forbiddenResponse(res, 'Access denied');
  } catch (error) {
    logger.error('Vendor owner/admin check error:', error);
    return forbiddenResponse(res, 'Access verification failed');
  }
};

/**
 * Check if user can manage product
 */
export const canManageProduct = async (req, res, next) => {
  try {
    if (!req.user) {
      return unauthorizedResponse(res, 'Authentication required');
    }

    const { role } = req.user;

    // Super admin can manage all products
    if (role === USER_ROLES.SUPER_ADMIN) {
      return next();
    }

    // For product creation, vendor just needs to be authenticated
    if (req.method === 'POST' && role === USER_ROLES.VENDOR) {
      return next();
    }

    // For product updates/deletes, check ownership
    const productId = req.params.id || req.params.productId;

    if (!productId) {
      return next(); // Let the controller handle missing ID
    }

    const Product = (await import('../models/Product.js')).default;
    const product = await Product.findById(productId);

    if (!product) {
      return next(); // Let the controller handle not found
    }

    // Admin needs to be assigned to the product's vendor
    if (role === USER_ROLES.ADMIN) {
      const isAssigned = await AdminAssignment.isAssigned(
        req.user._id,
        product.vendor
      );

      if (!isAssigned) {
        return forbiddenResponse(
          res,
          'You are not assigned to manage products for this vendor'
        );
      }

      return next();
    }

    // Vendor needs to own the product
    if (role === USER_ROLES.VENDOR) {
      if (product.vendor.toString() !== req.vendorId?.toString()) {
        return forbiddenResponse(res, 'You can only manage your own products');
      }

      return next();
    }

    return forbiddenResponse(res, 'Access denied');
  } catch (error) {
    logger.error('Product management check error:', error);
    return forbiddenResponse(res, 'Access verification failed');
  }
};

export default {
  authorize,
  isSuperAdmin,
  isAdmin,
  isVendor,
  isVendorOwnerOrAdmin,
  canManageProduct,
};
