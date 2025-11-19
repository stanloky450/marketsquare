import mongoose from 'mongoose';
import { MEDIA_PROVIDERS } from '../utils/constants.js';

const mediaSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, 'Media URL is required'],
    },
    provider: {
      type: String,
      enum: Object.values(MEDIA_PROVIDERS),
      default: MEDIA_PROVIDERS.CLOUDINARY,
    },
    publicId: {
      type: String,
      required: [true, 'Public ID is required'],
    },
    folder: {
      type: String,
      default: 'uploads',
    },
    ownerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner user is required'],
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    width: {
      type: Number,
    },
    height: {
      type: Number,
    },
    mime: {
      type: String,
    },
    size: {
      type: Number, // in bytes
    },
    resourceType: {
      type: String,
      enum: ['image', 'video', 'raw'],
      default: 'image',
    },
    format: {
      type: String,
    },
    usedIn: {
      type: String,
      enum: ['product', 'vendor', 'category', 'ad', 'other'],
      default: 'other',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
mediaSchema.index({ ownerUser: 1 });
mediaSchema.index({ vendor: 1 });
mediaSchema.index({ publicId: 1 });
mediaSchema.index({ createdAt: -1 });

// Virtual for aspect ratio
mediaSchema.virtual('aspectRatio').get(function () {
  if (!this.width || !this.height) return null;
  return this.width / this.height;
});

// Method to get thumbnail URL (for Cloudinary)
mediaSchema.methods.getThumbnailUrl = function (width = 200, height = 200) {
  if (this.provider === MEDIA_PROVIDERS.CLOUDINARY && this.resourceType === 'image') {
    const parts = this.url.split('/upload/');
    return `${parts[0]}/upload/w_${width},h_${height},c_fill/${parts[1]}`;
  }
  return this.url;
};

// Method to get optimized URL
mediaSchema.methods.getOptimizedUrl = function (options = {}) {
  if (this.provider === MEDIA_PROVIDERS.CLOUDINARY && this.resourceType === 'image') {
    const { width, height, quality = 'auto', format = 'auto' } = options;
    const parts = this.url.split('/upload/');
    let transformations = [`q_${quality}`, `f_${format}`];

    if (width) transformations.push(`w_${width}`);
    if (height) transformations.push(`h_${height}`);

    return `${parts[0]}/upload/${transformations.join(',')}/${parts[1]}`;
  }
  return this.url;
};

const Media = mongoose.model('Media', mediaSchema);

export default Media;
