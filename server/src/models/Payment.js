import mongoose from 'mongoose';
import { PAYMENT_TYPES, PAYMENT_STATUS, PAYMENT_PROVIDERS } from '../utils/constants.js';

const paymentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: Object.values(PAYMENT_TYPES),
      required: [true, 'Payment type is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    currency: {
      type: String,
      default: 'NGN',
      uppercase: true,
    },
    provider: {
      type: String,
      enum: Object.values(PAYMENT_PROVIDERS),
      default: PAYMENT_PROVIDERS.PAYSTACK,
    },
    reference: {
      type: String,
      required: [true, 'Payment reference is required'],
      unique: true,
    },
    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
    },
    providerResponse: {
      type: mongoose.Schema.Types.Mixed,
    },
    paidAt: {
      type: Date,
    },
    failedAt: {
      type: Date,
    },
    failureReason: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
paymentSchema.index({ reference: 1 }, { unique: true });
paymentSchema.index({ type: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ user: 1 });
paymentSchema.index({ vendor: 1 });
paymentSchema.index({ createdAt: -1 });

// Method to mark as success
paymentSchema.methods.markAsSuccess = function (response = {}) {
  this.status = PAYMENT_STATUS.SUCCESS;
  this.paidAt = new Date();
  this.providerResponse = response;
  return this.save();
};

// Method to mark as failed
paymentSchema.methods.markAsFailed = function (reason, response = {}) {
  this.status = PAYMENT_STATUS.FAILED;
  this.failedAt = new Date();
  this.failureReason = reason;
  this.providerResponse = response;
  return this.save();
};

// Method to check if payment is successful
paymentSchema.methods.isSuccessful = function () {
  return this.status === PAYMENT_STATUS.SUCCESS;
};

// Method to check if payment is pending
paymentSchema.methods.isPending = function () {
  return this.status === PAYMENT_STATUS.PENDING;
};

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
