import mongoose from 'mongoose';
import { PRODUCT_STATUS } from '../utils/constants.js';

const productVariantSchema = new mongoose.Schema(
  {
    size: {
      type: String,
      trim: true,
    },
    color: {
      type: String,
      trim: true,
    },
    sku: {
      type: String,
      trim: true,
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    price: {
      type: Number,
    },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'Vendor is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    discountPrice: {
      type: Number,
      min: [0, 'Discount price cannot be negative'],
      validate: {
        validator: function (value) {
          return value === undefined || value < this.price;
        },
        message: 'Discount price must be less than regular price',
      },
    },
    promo: {
      start: {
        type: Date,
      },
      end: {
        type: Date,
        validate: {
          validator: function (value) {
            return !this.promo?.start || !value || value >= this.promo.start;
          },
          message: 'Promo end date must be after start date',
        },
      },
    },
    sku: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
    },
    stock: {
      type: Number,
      required: [true, 'Stock is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    images: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Media',
      },
    ],
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    variants: [productVariantSchema],
    status: {
      type: String,
      enum: Object.values(PRODUCT_STATUS),
      default: PRODUCT_STATUS.DRAFT,
      index: true,
    },
    rejectionNote: {
      type: String,
      trim: true,
    },
    meta: {
      views: {
        type: Number,
        default: 0,
      },
      likes: {
        type: Number,
        default: 0,
      },
      sales: {
        type: Number,
        default: 0,
      },
      rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      reviewsCount: {
        type: Number,
        default: 0,
      },
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
    rejectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    rejectedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
productSchema.index({ vendor: 1, status: 1 });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ status: 1, createdAt: -1 });
productSchema.index({ price: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ sku: 1 }, { unique: true, sparse: true });
productSchema.index({ 'promo.start': 1, 'promo.end': 1 });

// Text index for search
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Virtual for effective price (considering discount)
productSchema.virtual('effectivePrice').get(function () {
  return this.discountPrice || this.price;
});

// Virtual for discount percentage
productSchema.virtual('discountPercentage').get(function () {
  if (!this.discountPrice) return 0;
  return Math.round(((this.price - this.discountPrice) / this.price) * 100);
});

// Virtual to check if product is on promo
productSchema.virtual('isOnPromo').get(function () {
  if (!this.promo || !this.promo.start || !this.promo.end) return false;

  const now = new Date();
  return now >= this.promo.start && now <= this.promo.end;
});

// Virtual for in stock status
productSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

// Method to check if product is approved
productSchema.methods.isApproved = function () {
  return this.status === PRODUCT_STATUS.APPROVED;
};

// Method to check if product is pending
productSchema.methods.isPending = function () {
  return this.status === PRODUCT_STATUS.PENDING;
};

// Method to approve product
productSchema.methods.approve = async function (approvedBy) {
  this.status = PRODUCT_STATUS.APPROVED;
  this.approvedBy = approvedBy;
  this.approvedAt = new Date();
  this.rejectionNote = undefined;
  this.rejectedBy = undefined;
  this.rejectedAt = undefined;
  return this.save();
};

// Method to reject product
productSchema.methods.reject = async function (rejectedBy, note) {
  this.status = PRODUCT_STATUS.REJECTED;
  this.rejectedBy = rejectedBy;
  this.rejectedAt = new Date();
  this.rejectionNote = note;
  this.approvedBy = undefined;
  this.approvedAt = undefined;
  return this.save();
};

// Method to increment views
productSchema.methods.incrementViews = function () {
  this.meta.views += 1;
  return this.save();
};

// Method to decrease stock
productSchema.methods.decreaseStock = function (quantity) {
  if (this.stock < quantity) {
    throw new Error('Insufficient stock');
  }
  this.stock -= quantity;
  this.meta.sales += quantity;
  return this.save();
};

// Method to increase stock
productSchema.methods.increaseStock = function (quantity) {
  this.stock += quantity;
  return this.save();
};

const Product = mongoose.model('Product', productSchema);

export default Product;
