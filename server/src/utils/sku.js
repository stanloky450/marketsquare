import crypto from 'crypto';

/**
 * Generate a random SKU
 * @param {string} prefix - Optional prefix for the SKU
 * @param {number} length - Length of random part (default: 8)
 * @returns {string} - Generated SKU
 */
export const generateSKU = (prefix = 'SKU', length = 8) => {
  const randomString = crypto
    .randomBytes(Math.ceil(length / 2))
    .toString('hex')
    .slice(0, length)
    .toUpperCase();

  return `${prefix}-${randomString}`;
};

/**
 * Generate SKU from product name and category
 * @param {string} productName - Product name
 * @param {string} categoryName - Category name
 * @returns {string} - Generated SKU
 */
export const generateProductSKU = (productName, categoryName = '') => {
  // Extract first 3 letters of category (or use 'GEN' for general)
  const categoryPrefix = categoryName
    ? categoryName.slice(0, 3).toUpperCase()
    : 'GEN';

  // Extract first 3 letters of product name
  const productPrefix = productName
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 3)
    .toUpperCase() || 'PRD';

  // Generate random 6-character string
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();

  // Combine: CAT-PRD-RANDOM (e.g., ELE-PHO-A1B2C3)
  return `${categoryPrefix}-${productPrefix}-${randomPart}`;
};

/**
 * Generate variant SKU
 * @param {string} baseSKU - Base product SKU
 * @param {object} variant - Variant details (size, color, etc.)
 * @returns {string} - Variant SKU
 */
export const generateVariantSKU = (baseSKU, variant = {}) => {
  const parts = [baseSKU];

  if (variant.size) {
    parts.push(variant.size.toUpperCase().replace(/[^a-zA-Z0-9]/g, ''));
  }

  if (variant.color) {
    parts.push(variant.color.slice(0, 3).toUpperCase().replace(/[^a-zA-Z0-9]/g, ''));
  }

  // Add random suffix if needed for uniqueness
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  parts.push(suffix);

  return parts.join('-');
};

/**
 * Check if SKU is valid format
 * @param {string} sku - SKU to validate
 * @returns {boolean} - Whether SKU is valid
 */
export const isValidSKU = (sku) => {
  // SKU should be alphanumeric with hyphens, 6-50 characters
  const skuRegex = /^[A-Z0-9-]{6,50}$/;
  return skuRegex.test(sku);
};

/**
 * Ensure SKU is unique by checking against database
 * @param {Model} ProductModel - Mongoose Product model
 * @param {string} sku - Proposed SKU
 * @param {number} attempt - Current attempt number
 * @returns {Promise<string>} - Unique SKU
 */
export const ensureUniqueSKU = async (ProductModel, sku, attempt = 0) => {
  const maxAttempts = 5;

  if (attempt >= maxAttempts) {
    throw new Error('Failed to generate unique SKU after maximum attempts');
  }

  const existing = await ProductModel.findOne({ sku });

  if (!existing) {
    return sku;
  }

  // SKU exists, try with different random suffix
  const newSKU = `${sku}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  return ensureUniqueSKU(ProductModel, newSKU, attempt + 1);
};

export default {
  generateSKU,
  generateProductSKU,
  generateVariantSKU,
  isValidSKU,
  ensureUniqueSKU,
};
