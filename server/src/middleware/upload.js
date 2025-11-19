import multer from 'multer';
import path from 'path';
import { UPLOAD_LIMITS } from '../utils/constants.js';
import { AppError } from './error.js';

/**
 * File filter for image uploads
 */
const imageFileFilter = (req, file, cb) => {
  const allowedTypes = UPLOAD_LIMITS.ALLOWED_IMAGE_TYPES;

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`,
        400,
        'INVALID_FILE_TYPE'
      ),
      false
    );
  }
};

/**
 * Multer configuration for memory storage (for Cloudinary upload)
 */
const storage = multer.memoryStorage();

/**
 * Single image upload middleware
 */
export const uploadSingleImage = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: UPLOAD_LIMITS.MAX_IMAGE_SIZE,
  },
}).single('image');

/**
 * Multiple images upload middleware
 */
export const uploadMultipleImages = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: UPLOAD_LIMITS.MAX_IMAGE_SIZE,
    files: UPLOAD_LIMITS.MAX_IMAGES_PER_PRODUCT,
  },
}).array('images', UPLOAD_LIMITS.MAX_IMAGES_PER_PRODUCT);

/**
 * Product images upload (with logo and profile photo)
 */
export const uploadVendorImages = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: UPLOAD_LIMITS.MAX_IMAGE_SIZE,
  },
}).fields([
  { name: 'logo', maxCount: 1 },
  { name: 'profilePhoto', maxCount: 1 },
]);

/**
 * Product images upload
 */
export const uploadProductImages = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: UPLOAD_LIMITS.MAX_IMAGE_SIZE,
    files: UPLOAD_LIMITS.MAX_IMAGES_PER_PRODUCT,
  },
}).array('images', UPLOAD_LIMITS.MAX_IMAGES_PER_PRODUCT);

/**
 * Generic file upload middleware
 */
export const uploadFile = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB for generic files
  },
}).single('file');

/**
 * Handle multer errors
 */
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: {
          message: `File too large. Maximum size is ${UPLOAD_LIMITS.MAX_IMAGE_SIZE / 1024 / 1024}MB`,
          code: 'FILE_TOO_LARGE',
        },
      });
    }

    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: {
          message: `Too many files. Maximum is ${UPLOAD_LIMITS.MAX_IMAGES_PER_PRODUCT}`,
          code: 'TOO_MANY_FILES',
        },
      });
    }

    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Unexpected file field',
          code: 'UNEXPECTED_FILE',
        },
      });
    }

    return res.status(400).json({
      success: false,
      error: {
        message: err.message,
        code: 'UPLOAD_ERROR',
      },
    });
  }

  next(err);
};

export default {
  uploadSingleImage,
  uploadMultipleImages,
  uploadVendorImages,
  uploadProductImages,
  uploadFile,
  handleUploadError,
};
