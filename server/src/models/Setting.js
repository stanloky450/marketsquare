import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, 'Setting key is required'],
      unique: true,
      trim: true,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'Setting value is required'],
    },
    type: {
      type: String,
      enum: ['string', 'number', 'boolean', 'object', 'array'],
      required: [true, 'Setting type is required'],
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      default: 'general',
      trim: true,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
settingSchema.index({ key: 1 }, { unique: true });
settingSchema.index({ category: 1 });

// Static method to get setting by key
settingSchema.statics.get = async function (key, defaultValue = null) {
  const setting = await this.findOne({ key });
  return setting ? setting.value : defaultValue;
};

// Static method to set setting value
settingSchema.statics.set = async function (key, value, updatedBy, options = {}) {
  const { type, description, category, isPublic } = options;

  return this.findOneAndUpdate(
    { key },
    {
      key,
      value,
      ...(type && { type }),
      ...(description && { description }),
      ...(category && { category }),
      ...(isPublic !== undefined && { isPublic }),
      updatedBy,
    },
    { upsert: true, new: true, runValidators: true }
  );
};

// Static method to get all public settings
settingSchema.statics.getPublic = function () {
  return this.find({ isPublic: true }).select('key value description category');
};

// Static method to get settings by category
settingSchema.statics.getByCategory = function (category) {
  return this.find({ category });
};

// Static method to bulk set settings
settingSchema.statics.bulkSet = async function (settings, updatedBy) {
  const operations = settings.map(({ key, value, ...options }) => ({
    updateOne: {
      filter: { key },
      update: {
        $set: {
          key,
          value,
          updatedBy,
          ...options,
        },
      },
      upsert: true,
    },
  }));

  return this.bulkWrite(operations);
};

// Initialize default settings
settingSchema.statics.initializeDefaults = async function () {
  const defaults = [
    {
      key: 'site_name',
      value: 'MarketSquare',
      type: 'string',
      description: 'Website name',
      category: 'general',
      isPublic: true,
    },
    {
      key: 'registration_fee',
      value: 5000,
      type: 'number',
      description: 'Vendor registration fee (in kobo)',
      category: 'payment',
      isPublic: false,
    },
    {
      key: 'currency',
      value: 'NGN',
      type: 'string',
      description: 'Default currency',
      category: 'payment',
      isPublic: true,
    },
    {
      key: 'max_product_images',
      value: 5,
      type: 'number',
      description: 'Maximum images per product',
      category: 'products',
      isPublic: false,
    },
    {
      key: 'enable_vendor_registration',
      value: true,
      type: 'boolean',
      description: 'Allow new vendor registrations',
      category: 'vendors',
      isPublic: true,
    },
  ];

  for (const setting of defaults) {
    await this.findOneAndUpdate(
      { key: setting.key },
      { $setOnInsert: setting },
      { upsert: true, new: true }
    );
  }
};

const Setting = mongoose.model('Setting', settingSchema);

export default Setting;
