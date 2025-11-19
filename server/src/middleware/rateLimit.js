import rateLimit from 'express-rate-limit';
import { config } from '../config/env.js';
import { errorResponse } from '../utils/apiResponse.js';

/**
 * General rate limiter
 */
export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'Too many requests, please try again later',
      429,
      null,
      'RATE_LIMIT_EXCEEDED'
    );
  },
});

/**
 * Strict rate limiter for authentication routes
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  skipSuccessfulRequests: true,
  message: 'Too many authentication attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'Too many authentication attempts, please try again after 15 minutes',
      429,
      null,
      'AUTH_RATE_LIMIT_EXCEEDED'
    );
  },
});

/**
 * Rate limiter for registration
 */
export const registrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 registrations per hour per IP
  message: 'Too many registration attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'Too many registration attempts, please try again after 1 hour',
      429,
      null,
      'REGISTRATION_RATE_LIMIT_EXCEEDED'
    );
  },
});

/**
 * Rate limiter for password reset
 */
export const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 requests per hour
  message: 'Too many password reset attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'Too many password reset attempts, please try again after 1 hour',
      429,
      null,
      'PASSWORD_RESET_RATE_LIMIT_EXCEEDED'
    );
  },
});

/**
 * Rate limiter for API endpoints (stricter)
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many API requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'API rate limit exceeded, please try again later',
      429,
      null,
      'API_RATE_LIMIT_EXCEEDED'
    );
  },
});

/**
 * Rate limiter for file uploads
 */
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // 50 uploads per hour
  message: 'Too many upload requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'Upload rate limit exceeded, please try again after 1 hour',
      429,
      null,
      'UPLOAD_RATE_LIMIT_EXCEEDED'
    );
  },
});

/**
 * Rate limiter for webhooks (very lenient)
 */
export const webhookLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 webhooks per minute
  skipFailedRequests: true,
  message: 'Too many webhook requests',
  standardHeaders: false,
  legacyHeaders: false,
});

export default {
  generalLimiter,
  authLimiter,
  registrationLimiter,
  passwordResetLimiter,
  apiLimiter,
  uploadLimiter,
  webhookLimiter,
};
