import mongoose from 'mongoose';
import { WEBHOOK_EVENT_TYPES, WEBHOOK_EVENT_STATUS } from '../utils/constants.js';

const webhookEventSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      required: [true, 'Provider is required'],
      default: 'paystack',
    },
    event: {
      type: String,
      enum: Object.values(WEBHOOK_EVENT_TYPES),
      required: [true, 'Event type is required'],
    },
    eventId: {
      type: String,
      unique: true,
      sparse: true,
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'Payload is required'],
    },
    status: {
      type: String,
      enum: Object.values(WEBHOOK_EVENT_STATUS),
      default: WEBHOOK_EVENT_STATUS.PENDING,
    },
    processedAt: {
      type: Date,
    },
    processingError: {
      type: String,
    },
    retryCount: {
      type: Number,
      default: 0,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
webhookEventSchema.index({ provider: 1 });
webhookEventSchema.index({ event: 1 });
webhookEventSchema.index({ eventId: 1 }, { unique: true, sparse: true });
webhookEventSchema.index({ status: 1 });
webhookEventSchema.index({ createdAt: -1 });

// Method to mark as processed
webhookEventSchema.methods.markAsProcessed = function (metadata = {}) {
  this.status = WEBHOOK_EVENT_STATUS.PROCESSED;
  this.processedAt = new Date();
  this.metadata = metadata;
  return this.save();
};

// Method to mark as failed
webhookEventSchema.methods.markAsFailed = function (error) {
  this.status = WEBHOOK_EVENT_STATUS.FAILED;
  this.processingError = error.message || error;
  this.retryCount += 1;
  return this.save();
};

// Static method to check if event was already processed
webhookEventSchema.statics.wasProcessed = async function (eventId) {
  const count = await this.countDocuments({
    eventId,
    status: WEBHOOK_EVENT_STATUS.PROCESSED,
  });
  return count > 0;
};

const WebhookEvent = mongoose.model('WebhookEvent', webhookEventSchema);

export default WebhookEvent;
