/**
 * Standard success response
 * @param {object} res - Express response object
 * @param {*} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code
 * @param {object} meta - Additional metadata (pagination, etc.)
 */
export const successResponse = (
  res,
  data = null,
  message = 'Success',
  statusCode = 200,
  meta = null
) => {
  const response = {
    success: true,
    message,
    data,
  };

  if (meta) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

/**
 * Standard error response
 * @param {object} res - Express response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code
 * @param {*} details - Error details
 * @param {string} code - Error code
 */
export const errorResponse = (
  res,
  message = 'An error occurred',
  statusCode = 500,
  details = null,
  code = null
) => {
  const response = {
    success: false,
    error: {
      message,
      ...(code && { code }),
      ...(details && { details }),
    },
  };

  return res.status(statusCode).json(response);
};

/**
 * Paginated response
 * @param {object} res - Express response object
 * @param {Array} data - Array of data items
 * @param {object} pagination - Pagination info
 * @param {string} message - Success message
 */
export const paginatedResponse = (
  res,
  data = [],
  pagination = {},
  message = 'Success'
) => {
  return res.status(200).json({
    success: true,
    message,
    data,
    meta: {
      pagination: {
        total: pagination.total || data.length,
        page: pagination.page || 1,
        limit: pagination.limit || data.length,
        totalPages: pagination.totalPages || 1,
        hasNextPage: pagination.hasNextPage || false,
        hasPrevPage: pagination.hasPrevPage || false,
        nextCursor: pagination.nextCursor || null,
      },
    },
  });
};

/**
 * Created response (201)
 * @param {object} res - Express response object
 * @param {*} data - Created resource data
 * @param {string} message - Success message
 */
export const createdResponse = (res, data, message = 'Resource created successfully') => {
  return successResponse(res, data, message, 201);
};

/**
 * No content response (204)
 * @param {object} res - Express response object
 */
export const noContentResponse = (res) => {
  return res.status(204).send();
};

/**
 * Bad request response (400)
 * @param {object} res - Express response object
 * @param {string} message - Error message
 * @param {*} details - Error details
 */
export const badRequestResponse = (res, message = 'Bad request', details = null) => {
  return errorResponse(res, message, 400, details, 'BAD_REQUEST');
};

/**
 * Unauthorized response (401)
 * @param {object} res - Express response object
 * @param {string} message - Error message
 */
export const unauthorizedResponse = (res, message = 'Unauthorized') => {
  return errorResponse(res, message, 401, null, 'UNAUTHORIZED');
};

/**
 * Forbidden response (403)
 * @param {object} res - Express response object
 * @param {string} message - Error message
 */
export const forbiddenResponse = (res, message = 'Forbidden') => {
  return errorResponse(res, message, 403, null, 'FORBIDDEN');
};

/**
 * Not found response (404)
 * @param {object} res - Express response object
 * @param {string} message - Error message
 */
export const notFoundResponse = (res, message = 'Resource not found') => {
  return errorResponse(res, message, 404, null, 'NOT_FOUND');
};

/**
 * Conflict response (409)
 * @param {object} res - Express response object
 * @param {string} message - Error message
 * @param {*} details - Error details
 */
export const conflictResponse = (res, message = 'Conflict', details = null) => {
  return errorResponse(res, message, 409, details, 'CONFLICT');
};

/**
 * Validation error response (422)
 * @param {object} res - Express response object
 * @param {*} errors - Validation errors
 */
export const validationErrorResponse = (res, errors) => {
  return errorResponse(
    res,
    'Validation failed',
    422,
    errors,
    'VALIDATION_ERROR'
  );
};

/**
 * Internal server error response (500)
 * @param {object} res - Express response object
 * @param {string} message - Error message
 */
export const serverErrorResponse = (res, message = 'Internal server error') => {
  return errorResponse(res, message, 500, null, 'INTERNAL_ERROR');
};

export default {
  successResponse,
  errorResponse,
  paginatedResponse,
  createdResponse,
  noContentResponse,
  badRequestResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  conflictResponse,
  validationErrorResponse,
  serverErrorResponse,
};
