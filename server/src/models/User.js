import mongoose from 'mongoose';
import { USER_ROLES, USER_STATUS } from '../utils/constants.js';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false, // Don't return password by default
    },
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      required: [true, 'Role is required'],
      default: USER_ROLES.VENDOR,
    },
    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.ACTIVE,
    },
    profile: {
      firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true,
      },
      lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true,
      },
      phone: {
        type: String,
        trim: true,
      },
      avatar: {
        type: String,
      },
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    lastLoginAt: {
      type: Date,
    },
    refreshToken: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ status: 1 });
userSchema.index({ createdAt: -1 });

// Virtual for full name
userSchema.virtual('fullName').get(function () {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

// Method to check if user is active
userSchema.methods.isActive = function () {
  return this.status === USER_STATUS.ACTIVE;
};

// Method to check if user has role
userSchema.methods.hasRole = function (role) {
  return this.role === role;
};

// Method to check if user is super admin
userSchema.methods.isSuperAdmin = function () {
  return this.role === USER_ROLES.SUPER_ADMIN;
};

// Method to check if user is admin
userSchema.methods.isAdmin = function () {
  return this.role === USER_ROLES.ADMIN;
};

// Method to check if user is vendor
userSchema.methods.isVendor = function () {
  return this.role === USER_ROLES.VENDOR;
};

// Method to get safe user object (without sensitive data)
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.refreshToken;
  delete obj.__v;
  return obj;
};

const User = mongoose.model('User', userSchema);

export default User;
