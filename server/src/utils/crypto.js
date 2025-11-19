import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { config } from '../config/env.js';

/**
 * Hash a password using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} - Hashed password
 */
export const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(config.bcrypt.saltRounds);
  return bcrypt.hash(password, salt);
};

/**
 * Compare password with hash
 * @param {string} password - Plain text password
 * @param {string} hash - Hashed password
 * @returns {Promise<boolean>} - Whether passwords match
 */
export const comparePassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};

/**
 * Generate a random token
 * @param {number} length - Token length in bytes
 * @returns {string} - Random token (hex)
 */
export const generateRandomToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Generate a random code (numbers only)
 * @param {number} length - Code length
 * @returns {string} - Random numeric code
 */
export const generateNumericCode = (length = 6) => {
  const max = Math.pow(10, length) - 1;
  const min = Math.pow(10, length - 1);
  return (Math.floor(Math.random() * (max - min + 1)) + min).toString();
};

/**
 * Generate a unique referral code
 * @param {string} prefix - Optional prefix
 * @param {number} length - Length of random part
 * @returns {string} - Referral code
 */
export const generateReferralCode = (prefix = 'REF', length = 6) => {
  const randomPart = crypto
    .randomBytes(Math.ceil(length / 2))
    .toString('hex')
    .slice(0, length)
    .toUpperCase();

  return `${prefix}${randomPart}`;
};

/**
 * Hash data using SHA256
 * @param {string} data - Data to hash
 * @returns {string} - SHA256 hash (hex)
 */
export const sha256Hash = (data) => {
  return crypto.createHash('sha256').update(data).digest('hex');
};

/**
 * Create HMAC signature
 * @param {string} data - Data to sign
 * @param {string} secret - Secret key
 * @param {string} algorithm - Hash algorithm (default: sha512)
 * @returns {string} - HMAC signature (hex)
 */
export const createHmacSignature = (data, secret, algorithm = 'sha512') => {
  return crypto.createHmac(algorithm, secret).update(data).digest('hex');
};

/**
 * Verify HMAC signature
 * @param {string} data - Original data
 * @param {string} signature - Signature to verify
 * @param {string} secret - Secret key
 * @param {string} algorithm - Hash algorithm (default: sha512)
 * @returns {boolean} - Whether signature is valid
 */
export const verifyHmacSignature = (data, signature, secret, algorithm = 'sha512') => {
  const expectedSignature = createHmacSignature(data, secret, algorithm);
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
};

/**
 * Generate a secure random password
 * @param {number} length - Password length (default: 12)
 * @returns {string} - Random password
 */
export const generateSecurePassword = (length = 12) => {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';

  for (let i = 0; i < length; i++) {
    const randomIndex = crypto.randomInt(0, charset.length);
    password += charset[randomIndex];
  }

  return password;
};

export default {
  hashPassword,
  comparePassword,
  generateRandomToken,
  generateNumericCode,
  generateReferralCode,
  sha256Hash,
  createHmacSignature,
  verifyHmacSignature,
  generateSecurePassword,
};
