import crypto from 'crypto';
import { config } from '../config/env.js';

/**
 * Generate a unique payment reference
 * @param {string} prefix - Prefix for the reference
 * @returns {string} - Payment reference
 */
export const generatePaymentReference = (prefix = 'PAY') => {
  const timestamp = Date.now();
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

/**
 * Format amount for Paystack (convert to kobo)
 * @param {number} amount - Amount in naira
 * @returns {number} - Amount in kobo
 */
export const formatAmountForPaystack = (amount) => {
  return Math.round(amount * 100);
};

/**
 * Format amount from Paystack (convert from kobo)
 * @param {number} amount - Amount in kobo
 * @returns {number} - Amount in naira
 */
export const formatAmountFromPaystack = (amount) => {
  return amount / 100;
};

/**
 * Validate Paystack webhook signature
 * @param {string} signature - Signature from webhook header
 * @param {string|object} payload - Webhook payload
 * @returns {boolean} - Whether signature is valid
 */
export const validateWebhookSignature = (signature, payload) => {
  const hash = crypto
    .createHmac('sha512', config.paystack.webhookSecret)
    .update(typeof payload === 'string' ? payload : JSON.stringify(payload))
    .digest('hex');

  return hash === signature;
};

/**
 * Build Paystack metadata object
 * @param {object} data - Metadata fields
 * @returns {object} - Formatted metadata
 */
export const buildMetadata = (data = {}) => {
  return {
    custom_fields: Object.entries(data).map(([key, value]) => ({
      display_name: key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      variable_name: key,
      value: value,
    })),
  };
};

/**
 * Parse Paystack metadata
 * @param {object} metadata - Paystack metadata object
 * @returns {object} - Parsed metadata
 */
export const parseMetadata = (metadata) => {
  if (!metadata || !metadata.custom_fields) {
    return {};
  }

  return metadata.custom_fields.reduce((acc, field) => {
    acc[field.variable_name] = field.value;
    return acc;
  }, {});
};

export default {
  generatePaymentReference,
  formatAmountForPaystack,
  formatAmountFromPaystack,
  validateWebhookSignature,
  buildMetadata,
  parseMetadata,
};
