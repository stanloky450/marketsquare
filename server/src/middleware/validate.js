import { validationErrorResponse } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';

/**
 * Validation middleware using Joi or Zod schemas
 * @param {object} schema - Validation schema (Joi/Zod)
 * @param {string} source - Source of data to validate ('body', 'query', 'params')
 */
export const validate = (schema, source = 'body') => {
  return async (req, res, next) => {
    try {
      const dataToValidate = req[source];

      // Check if schema is Joi or Zod
      if (schema.validateAsync) {
        // Joi schema
        try {
          const validated = await schema.validateAsync(dataToValidate, {
            abortEarly: false,
            stripUnknown: true,
          });

          req[source] = validated;
          next();
        } catch (error) {
          const errors = error.details.map((detail) => ({
            field: detail.path.join('.'),
            message: detail.message,
          }));

          logger.warn('Validation failed:', errors);
          return validationErrorResponse(res, errors);
        }
      } else if (schema.parseAsync || schema.safeParse) {
        // Zod schema
        const result = await (schema.parseAsync
          ? schema.parseAsync(dataToValidate)
          : schema.safeParse(dataToValidate));

        if (!result.success && result.error) {
          const errors = result.error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          }));

          logger.warn('Validation failed:', errors);
          return validationErrorResponse(res, errors);
        }

        req[source] = result.data || result;
        next();
      } else {
        throw new Error('Invalid validation schema');
      }
    } catch (error) {
      logger.error('Validation middleware error:', error);
      return validationErrorResponse(res, [
        { field: 'general', message: 'Validation failed' },
      ]);
    }
  };
};

/**
 * Validate request body
 * @param {object} schema - Validation schema
 */
export const validateBody = (schema) => validate(schema, 'body');

/**
 * Validate query parameters
 * @param {object} schema - Validation schema
 */
export const validateQuery = (schema) => validate(schema, 'query');

/**
 * Validate route parameters
 * @param {object} schema - Validation schema
 */
export const validateParams = (schema) => validate(schema, 'params');

/**
 * Sanitize request data (remove potentially dangerous fields)
 */
export const sanitize = (req, res, next) => {
  // Remove dangerous fields from body
  const dangerousFields = ['__proto__', 'constructor', 'prototype'];

  const sanitizeObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) return;

    dangerousFields.forEach((field) => {
      delete obj[field];
    });

    Object.keys(obj).forEach((key) => {
      if (typeof obj[key] === 'object') {
        sanitizeObject(obj[key]);
      }
    });
  };

  sanitizeObject(req.body);
  sanitizeObject(req.query);
  sanitizeObject(req.params);

  next();
};

export default {
  validate,
  validateBody,
  validateQuery,
  validateParams,
  sanitize,
};
