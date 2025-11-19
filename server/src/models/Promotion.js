import mongoose from 'mongoose';

const promotionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Promotion title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    imageUrl: {
      type: String,
    },
    targetUrl: {
      type: String,
    },
    startsAt: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endsAt: {
      type: Date,
      required: [true, 'End date is required'],
      validate: {
        validator: function (value) {
          return value >= this.startsAt;
        },
        message: 'End date must be after start date',
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Created by is required'],
    },
    active: {
      type: Boolean,
      default: true,
    },
    priority: {
      type: Number,
      default: 0,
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
promotionSchema.index({ product: 1 });
promotionSchema.index({ vendor: 1 });
promotionSchema.index({ startsAt: 1, endsAt: 1 });
promotionSchema.index({ active: 1 });
promotionSchema.index({ priority: -1 });

// Virtual to check if promotion is currently active
promotionSchema.virtual('isCurrentlyActive').get(function () {
  if (!this.active) return false;

  const now = new Date();
  return now >= this.startsAt && now <= this.endsAt;
});

// Method to check if promotion is valid
promotionSchema.methods.isValid = function () {
  return this.isCurrentlyActive;
};

// Method to activate promotion
promotionSchema.methods.activate = function () {
  this.active = true;
  return this.save();
};

// Method to deactivate promotion
promotionSchema.methods.deactivate = function () {
  this.active = false;
  return this.save();
};

// Method to increment views
promotionSchema.methods.incrementViews = function () {
  this.meta.views += 1;
  return this.save();
};

// Method to increment clicks
promotionSchema.methods.incrementClicks = function () {
  this.meta.clicks += 1;
  return this.save();
};

// Static method to get active promotions
promotionSchema.statics.getActive = function () {
  const now = new Date();
  return this.find({
    active: true,
    startsAt: { $lte: now },
    endsAt: { $gte: now },
  }).sort({ priority: -1 });
};

const Promotion = mongoose.model('Promotion', promotionSchema);

export default Promotion;
