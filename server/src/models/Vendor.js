import mongoose from 'mongoose';
import slugify from 'slugify';
import { VENDOR_STATUS } from '../utils/constants.js';

const vendorSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner is required'],
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    logoUrl: {
      type: String,
    },
    profilePhotoUrl: {
      type: String,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    whatsapp: {
      type: String,
      trim: true,
    },
    socials: {
      facebook: {
        type: String,
        trim: true,
      },
      instagram: {
        type: String,
        trim: true,
      },
      x: {
        type: String,
        trim: true,
      },
    },
    referralCodeUsed: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(VENDOR_STATUS),
      default: VENDOR_STATUS.PENDING,
    },
    subdomain: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Subdomain can only contain lowercase letters, numbers, and hyphens'],
    },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },
    meta: {
      views: {
        type: Number,
        default: 0,
      },
      followers: {
        type: Number,
        default: 0,
      },
      totalSales: {
        type: Number,
        default: 0,
      },
      totalRevenue: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
vendorSchema.index({ businessName: 1 });
vendorSchema.index({ subdomain: 1 });
vendorSchema.index({ status: 1 });
vendorSchema.index({ owner: 1 });
vendorSchema.index({ createdAt: -1 });

// Virtual for products count (will be populated separately)
vendorSchema.virtual('productsCount', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'vendor',
  count: true,
});

// Pre-save middleware to generate subdomain
vendorSchema.pre('save', async function (next) {
  // Only generate subdomain if it's a new vendor or businessName changed
  if (this.isNew || this.isModified('businessName')) {
    if (!this.subdomain) {
      // Generate base subdomain from business name
      let baseSubdomain = slugify(this.businessName, {
        lower: true,
        strict: true,
        remove: /[*+~.()'"!:@]/g,
      });

      // Ensure subdomain is unique
      let subdomain = baseSubdomain;
      let counter = 1;

      while (await mongoose.models.Vendor.findOne({ subdomain })) {
        subdomain = `${baseSubdomain}-${counter}`;
        counter++;
      }

      this.subdomain = subdomain;
    }
  }

  next();
});

// Method to check if vendor is active
vendorSchema.methods.isActive = function () {
  return this.status === VENDOR_STATUS.ACTIVE;
};

// Method to check if vendor is pending
vendorSchema.methods.isPending = function () {
  return this.status === VENDOR_STATUS.PENDING;
};

// Method to activate vendor
vendorSchema.methods.activate = function () {
  this.status = VENDOR_STATUS.ACTIVE;
  return this.save();
};

// Method to suspend vendor
vendorSchema.methods.suspend = function () {
  this.status = VENDOR_STATUS.SUSPENDED;
  return this.save();
};

// Method to increment views
vendorSchema.methods.incrementViews = function () {
  this.meta.views += 1;
  return this.save();
};

const Vendor = mongoose.model('Vendor', vendorSchema);

export default Vendor;
