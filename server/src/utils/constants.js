// User Roles
export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  VENDOR: 'vendor',
};

// User Status
export const USER_STATUS = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  INACTIVE: 'inactive',
};

// Vendor Status
export const VENDOR_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  REJECTED: 'rejected',
};

// Product Status
export const PRODUCT_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

// Payment Types
export const PAYMENT_TYPES = {
  REGISTRATION: 'registration',
  ORDER: 'order',
  SUBSCRIPTION: 'subscription',
};

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  SUCCESS: 'success',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
};

// Payment Providers
export const PAYMENT_PROVIDERS = {
  PAYSTACK: 'paystack',
};

// Referral Status
export const REFERRAL_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

// Media Providers
export const MEDIA_PROVIDERS = {
  CLOUDINARY: 'cloudinary',
  S3: 's3',
};

// Ad Placement Slots
export const AD_SLOTS = {
  HOME_HERO: 'home_hero',
  MID_BANNER: 'mid_banner',
  SIDEBAR: 'sidebar',
  FOOTER: 'footer',
};

// Order Status
export const ORDER_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
};

// Sort Options
export const SORT_OPTIONS = {
  FEATURED: 'featured',
  NEWEST: 'newest',
  PRICE_ASC: 'price_asc',
  PRICE_DESC: 'price_desc',
  PROMO: 'promo',
  POPULAR: 'popular',
};

// Webhook Event Types
export const WEBHOOK_EVENT_TYPES = {
  CHARGE_SUCCESS: 'charge.success',
  TRANSFER_SUCCESS: 'transfer.success',
  TRANSFER_FAILED: 'transfer.failed',
};

// Webhook Event Status
export const WEBHOOK_EVENT_STATUS = {
  PENDING: 'pending',
  PROCESSED: 'processed',
  FAILED: 'failed',
};

// Pagination Defaults
export const PAGINATION = {
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
  DEFAULT_PAGE: 1,
};

// File Upload Limits
export const UPLOAD_LIMITS = {
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_IMAGES_PER_PRODUCT: 5,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
};

// Default Categories (for seeding)
export const DEFAULT_CATEGORIES = [
  { name: 'Electronics', slug: 'electronics', icon: '📱' },
  { name: 'Fashion', slug: 'fashion', icon: '👗' },
  { name: 'Home & Garden', slug: 'home-garden', icon: '🏡' },
  { name: 'Sports & Outdoors', slug: 'sports-outdoors', icon: '⚽' },
  { name: 'Beauty & Health', slug: 'beauty-health', icon: '💄' },
  { name: 'Toys & Games', slug: 'toys-games', icon: '🎮' },
  { name: 'Books & Media', slug: 'books-media', icon: '📚' },
  { name: 'Food & Beverages', slug: 'food-beverages', icon: '🍔' },
  { name: 'Automotive', slug: 'automotive', icon: '🚗' },
  { name: 'Office Supplies', slug: 'office-supplies', icon: '📎' },
];

export default {
  USER_ROLES,
  USER_STATUS,
  VENDOR_STATUS,
  PRODUCT_STATUS,
  PAYMENT_TYPES,
  PAYMENT_STATUS,
  PAYMENT_PROVIDERS,
  REFERRAL_STATUS,
  MEDIA_PROVIDERS,
  AD_SLOTS,
  ORDER_STATUS,
  SORT_OPTIONS,
  WEBHOOK_EVENT_TYPES,
  WEBHOOK_EVENT_STATUS,
  PAGINATION,
  UPLOAD_LIMITS,
  DEFAULT_CATEGORIES,
};
