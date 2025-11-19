import { PAGINATION } from '../utils/constants.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/query.js';

/**
 * Pagination middleware - Extracts and validates pagination parameters
 */
export const paginate = (req, res, next) => {
  const { page, limit, skip } = getPaginationParams(req.query);

  req.pagination = {
    page,
    limit,
    skip,
  };

  next();
};

/**
 * Add pagination metadata to response
 * @param {object} res - Express response object
 * @param {number} total - Total count of items
 * @param {object} pagination - Pagination parameters
 */
export const addPaginationMeta = (res, total, pagination) => {
  const { page, limit } = pagination;
  const meta = buildPaginationMeta(total, page, limit);

  return meta;
};

/**
 * Cursor-based pagination middleware
 */
export const cursorPaginate = (req, res, next) => {
  const cursor = req.query.cursor;
  const limit = Math.min(
    parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT,
    PAGINATION.MAX_LIMIT
  );

  req.cursorPagination = {
    cursor,
    limit,
    filter: cursor ? { _id: { $lt: cursor } } : {},
  };

  next();
};

/**
 * Add cursor pagination metadata to response
 * @param {Array} items - Array of items
 * @param {number} limit - Items per page
 */
export const addCursorMeta = (items, limit) => {
  const hasNextPage = items.length === limit;
  const nextCursor = hasNextPage ? items[items.length - 1]._id : null;

  return {
    hasNextPage,
    nextCursor,
    limit,
  };
};

export default {
  paginate,
  addPaginationMeta,
  cursorPaginate,
  addCursorMeta,
};
