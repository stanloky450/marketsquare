import mongoose from 'mongoose';
import { REFERRAL_STATUS } from '../utils/constants.js';

const referralSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Referral code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9]+$/, 'Referral code can only contain uppercase letters and numbers'],
    },
    label: {
      type: String,
      trim: true,
    },
    maxUses: {
      type: Number,
      default: null, // null means unlimited
      min: [0, 'Max uses cannot be negative'],
    },
    usedCount: {
      type: Number,
      default: 0,
      min: [0, 'Used count cannot be negative'],
    },
    discountPercent: {
      type: Number,
      required: [true, 'Discount percentage is required'],
      min: [0, 'Discount cannot be negative'],
      max: [100, 'Discount cannot exceed 100%'],
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Created by is required'],
    },
    status: {
      type: String,
      enum: Object.values(REFERRAL_STATUS),
      default: REFERRAL_STATUS.ACTIVE,
    },
    lastUsedAt: {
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
referralSchema.index({ code: 1 }, { unique: true });
referralSchema.index({ status: 1 });
referralSchema.index({ createdBy: 1 });
referralSchema.index({ createdAt: -1 });

// Virtual for registered vendors count
referralSchema.virtual('registeredVendorsCount', {
  ref: 'Vendor',
  localField: 'code',
  foreignField: 'referralCodeUsed',
  count: true,
});

// Method to check if code is still valid
referralSchema.methods.isValid = function () {
  if (this.status !== REFERRAL_STATUS.ACTIVE) {
    return false;
  }

  if (this.maxUses !== null && this.usedCount >= this.maxUses) {
    return false;
  }

  return true;
};

// Method to check if code can be used
referralSchema.methods.canBeUsed = function () {
  return this.isValid();
};

// Method to increment usage
referralSchema.methods.incrementUsage = async function () {
  this.usedCount += 1;
  this.lastUsedAt = new Date();

  // Auto-deactivate if max uses reached
  if (this.maxUses !== null && this.usedCount >= this.maxUses) {
    this.status = REFERRAL_STATUS.INACTIVE;
  }

  return this.save();
};

// Method to activate referral
referralSchema.methods.activate = function () {
  this.status = REFERRAL_STATUS.ACTIVE;
  return this.save();
};

// Method to deactivate referral
referralSchema.methods.deactivate = function () {
  this.status = REFERRAL_STATUS.INACTIVE;
  return this.save();
};

// Method to get remaining uses
referralSchema.methods.getRemainingUses = function () {
  if (this.maxUses === null) {
    return Infinity;
  }
  return Math.max(0, this.maxUses - this.usedCount);
};

const Referral = mongoose.model('Referral', referralSchema);

export default Referral;
