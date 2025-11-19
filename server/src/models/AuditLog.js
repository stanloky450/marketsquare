import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    action: {
      type: String,
      required: [true, 'Action is required'],
      trim: true,
    },
    resource: {
      type: String,
      required: [true, 'Resource type is required'],
      trim: true,
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
    },
    ipAddress: {
      type: String,
    },
    userAgent: {
      type: String,
    },
    status: {
      type: String,
      enum: ['success', 'failure'],
      default: 'success',
    },
    errorMessage: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ resource: 1, resourceId: 1 });
auditLogSchema.index({ createdAt: -1 });

// TTL index to auto-delete old logs (optional - after 90 days)
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

// Static method to log action
auditLogSchema.statics.log = async function ({
  user,
  action,
  resource,
  resourceId,
  details,
  ipAddress,
  userAgent,
  status = 'success',
  errorMessage,
}) {
  return this.create({
    user,
    action,
    resource,
    resourceId,
    details,
    ipAddress,
    userAgent,
    status,
    errorMessage,
  });
};

// Static method to get logs for a user
auditLogSchema.statics.getUserLogs = function (userId, limit = 50) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('user', 'email profile.firstName profile.lastName');
};

// Static method to get logs for a resource
auditLogSchema.statics.getResourceLogs = function (resource, resourceId, limit = 50) {
  return this.find({ resource, resourceId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('user', 'email profile.firstName profile.lastName');
};

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
