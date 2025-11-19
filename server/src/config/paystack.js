import axios from 'axios';
import crypto from 'crypto';
import { config } from './env.js';
import { logger } from '../utils/logger.js';

const PAYSTACK_BASE_URL = 'https://api.paystack.co';

/**
 * Create axios instance for Paystack API
 */
const paystackApi = axios.create({
  baseURL: PAYSTACK_BASE_URL,
  headers: {
    Authorization: `Bearer ${config.paystack.secretKey}`,
    'Content-Type': 'application/json',
  },
});

/**
 * Initialize a payment transaction
 * @param {object} params - Payment parameters
 * @returns {Promise<object>} - Payment initialization result
 */
export const initializePayment = async ({ email, amount, reference, metadata = {} }) => {
  try {
    const response = await paystackApi.post('/transaction/initialize', {
      email,
      amount: amount * 100, // Convert to kobo
      reference,
      currency: config.paystack.currency,
      metadata,
      callback_url: `${config.clientUrl}/payment/callback`,
    });

    return response.data.data;
  } catch (error) {
    logger.error('Paystack initialization error:', error.response?.data || error.message);
    throw new Error(
      error.response?.data?.message || 'Payment initialization failed'
    );
  }
};

/**
 * Verify a payment transaction
 * @param {string} reference - Transaction reference
 * @returns {Promise<object>} - Verification result
 */
export const verifyPayment = async (reference) => {
  try {
    const response = await paystackApi.get(`/transaction/verify/${reference}`);

    return response.data.data;
  } catch (error) {
    logger.error('Paystack verification error:', error.response?.data || error.message);
    throw new Error(
      error.response?.data?.message || 'Payment verification failed'
    );
  }
};

/**
 * Verify Paystack webhook signature
 * @param {string} signature - Signature from webhook header
 * @param {object} body - Webhook payload
 * @returns {boolean} - Whether signature is valid
 */
export const verifyWebhookSignature = (signature, body) => {
  try {
    const hash = crypto
      .createHmac('sha512', config.paystack.webhookSecret)
      .update(JSON.stringify(body))
      .digest('hex');

    return hash === signature;
  } catch (error) {
    logger.error('Webhook signature verification error:', error);
    return false;
  }
};

/**
 * List all transactions
 * @param {object} params - Query parameters
 * @returns {Promise<object>} - List of transactions
 */
export const listTransactions = async (params = {}) => {
  try {
    const response = await paystackApi.get('/transaction', { params });

    return response.data.data;
  } catch (error) {
    logger.error('Paystack list transactions error:', error.response?.data || error.message);
    throw new Error('Failed to fetch transactions');
  }
};

/**
 * Fetch a single transaction
 * @param {string} transactionId - Transaction ID
 * @returns {Promise<object>} - Transaction details
 */
export const getTransaction = async (transactionId) => {
  try {
    const response = await paystackApi.get(`/transaction/${transactionId}`);

    return response.data.data;
  } catch (error) {
    logger.error('Paystack get transaction error:', error.response?.data || error.message);
    throw new Error('Failed to fetch transaction');
  }
};

/**
 * Calculate registration fee with referral discount
 * @param {number} discountPercent - Discount percentage (0-100)
 * @returns {number} - Final amount to charge
 */
export const calculateRegistrationFee = (discountPercent = 0) => {
  const baseFee = config.paystack.registrationFee;
  const discount = (baseFee * discountPercent) / 100;
  return Math.max(0, baseFee - discount);
};

export default {
  initializePayment,
  verifyPayment,
  verifyWebhookSignature,
  listTransactions,
  getTransaction,
  calculateRegistrationFee,
};
