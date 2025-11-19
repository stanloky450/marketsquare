import { v2 as cloudinary } from 'cloudinary';
import { config } from './env.js';
import { logger } from '../utils/logger.js';

// Configure Cloudinary
cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
  secure: true,
});

/**
 * Generate signed upload parameters for direct client-side upload
 * @param {string} folder - The folder to upload to
 * @param {object} options - Additional upload options
 * @returns {object} - Signed upload parameters
 */
export const generateUploadSignature = (folder = 'products', options = {}) => {
  const timestamp = Math.round(new Date().getTime() / 1000);

  const uploadParams = {
    timestamp,
    folder,
    ...options,
  };

  const signature = cloudinary.utils.api_sign_request(
    uploadParams,
    config.cloudinary.apiSecret
  );

  return {
    signature,
    timestamp,
    cloudName: config.cloudinary.cloudName,
    apiKey: config.cloudinary.apiKey,
    folder,
    ...options,
  };
};

/**
 * Upload a file to Cloudinary
 * @param {string} filePath - Path or data URI of the file
 * @param {object} options - Upload options
 * @returns {Promise<object>} - Upload result
 */
export const uploadFile = async (filePath, options = {}) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: options.folder || 'uploads',
      resource_type: options.resourceType || 'auto',
      transformation: options.transformation || null,
      ...options,
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      resourceType: result.resource_type,
      bytes: result.bytes,
    };
  } catch (error) {
    logger.error('Cloudinary upload error:', error);
    throw new Error(`File upload failed: ${error.message}`);
  }
};

/**
 * Delete a file from Cloudinary
 * @param {string} publicId - Public ID of the file to delete
 * @param {string} resourceType - Type of resource (image, video, raw)
 * @returns {Promise<object>} - Deletion result
 */
export const deleteFile = async (publicId, resourceType = 'image') => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    return result;
  } catch (error) {
    logger.error('Cloudinary delete error:', error);
    throw new Error(`File deletion failed: ${error.message}`);
  }
};

/**
 * Delete multiple files from Cloudinary
 * @param {string[]} publicIds - Array of public IDs
 * @param {string} resourceType - Type of resource
 * @returns {Promise<object>} - Deletion result
 */
export const deleteMultipleFiles = async (publicIds, resourceType = 'image') => {
  try {
    const result = await cloudinary.api.delete_resources(publicIds, {
      resource_type: resourceType,
    });

    return result;
  } catch (error) {
    logger.error('Cloudinary batch delete error:', error);
    throw new Error(`Batch file deletion failed: ${error.message}`);
  }
};

export default {
  cloudinary,
  generateUploadSignature,
  uploadFile,
  deleteFile,
  deleteMultipleFiles,
};
