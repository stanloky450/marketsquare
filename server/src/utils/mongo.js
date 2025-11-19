import mongoose from 'mongoose';

/**
 * Check if a value is a valid MongoDB ObjectId
 * @param {*} id - Value to check
 * @returns {boolean} - Whether value is valid ObjectId
 */
export const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

/**
 * Convert string to MongoDB ObjectId
 * @param {string} id - ID string
 * @returns {mongoose.Types.ObjectId} - ObjectId
 */
export const toObjectId = (id) => {
  return new mongoose.Types.ObjectId(id);
};

/**
 * Safely convert multiple IDs to ObjectIds
 * @param {string[]} ids - Array of ID strings
 * @returns {mongoose.Types.ObjectId[]} - Array of ObjectIds
 */
export const toObjectIds = (ids) => {
  return ids.filter(isValidObjectId).map(toObjectId);
};

/**
 * Check if document exists
 * @param {Model} Model - Mongoose model
 * @param {string} id - Document ID
 * @returns {Promise<boolean>} - Whether document exists
 */
export const documentExists = async (Model, id) => {
  if (!isValidObjectId(id)) return false;
  const count = await Model.countDocuments({ _id: id });
  return count > 0;
};

/**
 * Get document or throw error
 * @param {Model} Model - Mongoose model
 * @param {string} id - Document ID
 * @param {string} message - Error message
 * @returns {Promise<Document>} - Document
 */
export const getDocumentOrFail = async (Model, id, message = 'Document not found') => {
  if (!isValidObjectId(id)) {
    throw new Error('Invalid ID format');
  }

  const doc = await Model.findById(id);

  if (!doc) {
    throw new Error(message);
  }

  return doc;
};

/**
 * Safe delete (soft delete by setting deleted flag)
 * @param {Document} doc - Mongoose document
 * @param {string} deletedField - Name of deleted flag field
 * @returns {Promise<Document>} - Updated document
 */
export const safeDelete = async (doc, deletedField = 'isDeleted') => {
  doc[deletedField] = true;
  doc.deletedAt = new Date();
  return doc.save();
};

/**
 * Build aggregation pipeline for pagination
 * @param {object[]} pipeline - Base aggregation pipeline
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @returns {object[]} - Aggregation pipeline with pagination
 */
export const paginateAggregation = (pipeline, page, limit) => {
  const skip = (page - 1) * limit;

  return [
    ...pipeline,
    {
      $facet: {
        metadata: [{ $count: 'total' }],
        data: [{ $skip: skip }, { $limit: limit }],
      },
    },
    {
      $project: {
        data: 1,
        total: { $arrayElemAt: ['$metadata.total', 0] },
      },
    },
  ];
};

/**
 * Create text index on multiple fields
 * @param {Model} Model - Mongoose model
 * @param {string[]} fields - Fields to index
 * @returns {Promise<void>}
 */
export const createTextIndex = async (Model, fields) => {
  const indexSpec = {};
  fields.forEach((field) => {
    indexSpec[field] = 'text';
  });

  try {
    await Model.collection.createIndex(indexSpec);
  } catch (error) {
    console.warn(`Text index creation warning for ${Model.modelName}:`, error.message);
  }
};

/**
 * Batch update documents
 * @param {Model} Model - Mongoose model
 * @param {object} filter - Filter criteria
 * @param {object} update - Update operations
 * @returns {Promise<object>} - Update result
 */
export const batchUpdate = async (Model, filter, update) => {
  return Model.updateMany(filter, update);
};

/**
 * Batch delete documents
 * @param {Model} Model - Mongoose model
 * @param {object} filter - Filter criteria
 * @returns {Promise<object>} - Delete result
 */
export const batchDelete = async (Model, filter) => {
  return Model.deleteMany(filter);
};

/**
 * Get random documents
 * @param {Model} Model - Mongoose model
 * @param {number} count - Number of documents to retrieve
 * @param {object} filter - Optional filter
 * @returns {Promise<Document[]>} - Random documents
 */
export const getRandomDocuments = async (Model, count, filter = {}) => {
  return Model.aggregate([{ $match: filter }, { $sample: { size: count } }]);
};

export default {
  isValidObjectId,
  toObjectId,
  toObjectIds,
  documentExists,
  getDocumentOrFail,
  safeDelete,
  paginateAggregation,
  createTextIndex,
  batchUpdate,
  batchDelete,
  getRandomDocuments,
};
