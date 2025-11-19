import mongoose from 'mongoose';
import { AD_SLOTS } from '../utils/constants.js';

const adPlacementSchema = new mongoose.Schema(
  {
    slot: {
      type: String,
      enum: Object.values(AD_SLOTS),
      required: [true, 'Ad slot is required'],
    },
    title: {
      type: String,
      trim: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
    },
    targetUrl: {
      type: String,
      trim: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    priority: {
      type: Number,
      default: 0,
    },
    startsAt: {
      type: Date,
    },
    endsAt: {
      type: Date,
      validate: {
        validator: function (value) {
          return !this.startsAt || !value || value >= this.startsAt;
        },
        message: 'End date must be after start date',
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Created by is required'],
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    meta: {
      views: {
        type: Number,
        default: 0,
      },
      clicks: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
adPlacementSchema.index({ slot: 1, active: 1 });
adPlacementSchema.index({ priority: -1 });
adPlacementSchema.index({ startsAt: 1, endsAt: 1 });

// Virtual to check if ad is currently active
adPlacementSchema.virtual('isCurrentlyActive').get(function () {
  if (!this.active) return false;

  if (!this.startsAt && !this.endsAt) return true;

  const now = new Date();

  if (this.startsAt && now < this.startsAt) return false;
  if (this.endsAt && now > this.endsAt) return false;

  return true;
});

// Method to activate ad
adPlacementSchema.methods.activate = function () {
  this.active = true;
  return this.save();
};

// Method to deactivate ad
adPlacementSchema.methods.deactivate = function () {
  this.active = false;
  return this.save();
};

// Method to increment views
adPlacementSchema.methods.incrementViews = function () {
  this.meta.views += 1;
  return this.save();
};

// Method to increment clicks
adPlacementSchema.methods.incrementClicks = function () {
  this.meta.clicks += 1;
  return this.save();
};

// Static method to get active ads for a slot
adPlacementSchema.statics.getActiveForSlot = function (slot) {
  const now = new Date();
  return this.find({
    slot,
    active: true,
    $or: [
      { startsAt: null, endsAt: null },
      { startsAt: { $lte: now }, endsAt: { $gte: now } },
      { startsAt: { $lte: now }, endsAt: null },
      { startsAt: null, endsAt: { $gte: now } },
    ],
  }).sort({ priority: -1 });
};

const AdPlacement = mongoose.model('AdPlacement', adPlacementSchema);

export default AdPlacement;
