import { PAGINATION } from './constants.js';

/**
 * Build filter object from query parameters
 * @param {object} query - Request query object
 * @param {string[]} allowedFields - Whitelisted filter fields
 * @returns {object} - MongoDB filter object
 */
export const buildFilter = (query, allowedFields = []) => {
  const filter = {};

  allowedFields.forEach((field) => {
    if (query[field] !== undefined) {
      filter[field] = query[field];
    }
  });

  return filter;
};

/**
 * Build search filter for text search
 * @param {string} searchTerm - Search term
 * @param {string[]} searchFields - Fields to search in
 * @returns {object} - MongoDB filter object
 */
export const buildSearchFilter = (searchTerm, searchFields = []) => {
  if (!searchTerm || searchFields.length === 0) {
    return {};
  }

  return {
    $or: searchFields.map((field) => ({
      [field]: { $regex: searchTerm, $options: 'i' },
    })),
  };
};

/**
 * Build price range filter
 * @param {number} minPrice - Minimum price
 * @param {number} maxPrice - Maximum price
 * @returns {object} - MongoDB filter object
 */
export const buildPriceFilter = (minPrice, maxPrice) => {
  const filter = {};

  if (minPrice !== undefined && minPrice !== null) {
    filter.$gte = parseFloat(minPrice);
  }

  if (maxPrice !== undefined && maxPrice !== null) {
    filter.$lte = parseFloat(maxPrice);
  }

  return Object.keys(filter).length > 0 ? { price: filter } : {};
};

/**
 * Build date range filter
 * @param {string} startDate - Start date (ISO string)
 * @param {string} endDate - End date (ISO string)
 * @param {string} field - Date field name
 * @returns {object} - MongoDB filter object
 */
export const buildDateRangeFilter = (startDate, endDate, field = 'createdAt') => {
  const filter = {};

  if (startDate) {
    filter.$gte = new Date(startDate);
  }

  if (endDate) {
    filter.$lte = new Date(endDate);
  }

  return Object.keys(filter).length > 0 ? { [field]: filter } : {};
};

/**
 * Build sort object from query
 * @param {string} sortBy - Sort field
 * @param {string} sortOrder - Sort order (asc/desc)
 * @param {object} sortMap - Mapping of sort options to MongoDB sort objects
 * @returns {object} - MongoDB sort object
 */
export const buildSort = (sortBy, sortOrder = 'desc', sortMap = {}) => {
  // If using predefined sort map
  if (sortBy && sortMap[sortBy]) {
    return sortMap[sortBy];
  }

  // Default sort
  if (!sortBy) {
    return { createdAt: -1 };
  }

  // Custom sort
  const order = sortOrder === 'asc' ? 1 : -1;
  return { [sortBy]: order };
};

/**
 * Get pagination parameters from query
 * @param {object} query - Request query object
 * @returns {object} - Pagination parameters
 */
export const getPaginationParams = (query) => {
  const page = Math.max(1, parseInt(query.page) || PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(
    parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT,
    PAGINATION.MAX_LIMIT
  );
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

/**
 * Build pagination metadata
 * @param {number} total - Total count
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @returns {object} - Pagination metadata
 */
export const buildPaginationMeta = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);

  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

/**
 * Build cursor-based pagination params
 * @param {string} cursor - Cursor (usually _id or timestamp)
 * @param {number} limit - Items per page
 * @returns {object} - Cursor pagination params
 */
export const getCursorPaginationParams = (cursor, limit) => {
  const pageLimit = Math.min(
    parseInt(limit) || PAGINATION.DEFAULT_LIMIT,
    PAGINATION.MAX_LIMIT
  );

  const filter = cursor ? { _id: { $lt: cursor } } : {};

  return { filter, limit: pageLimit };
};

/**
 * Sanitize query object (remove undefined/null values)
 * @param {object} obj - Object to sanitize
 * @returns {object} - Sanitized object
 */
export const sanitizeQuery = (obj) => {
  return Object.keys(obj).reduce((acc, key) => {
    if (obj[key] !== undefined && obj[key] !== null && obj[key] !== '') {
      acc[key] = obj[key];
    }
    return acc;
  }, {});
};

/**
 * Parse array from query string
 * @param {string|string[]} value - Query value
 * @returns {string[]} - Array of values
 */
export const parseArrayParam = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') return value.split(',').map((v) => v.trim());
  return [];
};

export default {
  buildFilter,
  buildSearchFilter,
  buildPriceFilter,
  buildDateRangeFilter,
  buildSort,
  getPaginationParams,
  buildPaginationMeta,
  getCursorPaginationParams,
  sanitizeQuery,
  parseArrayParam,
};
