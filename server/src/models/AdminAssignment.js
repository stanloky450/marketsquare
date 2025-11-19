import mongoose from 'mongoose';

const adminAssignmentSchema = new mongoose.Schema(
  {
    adminUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Admin user is required'],
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'Vendor is required'],
    },
    region: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
adminAssignmentSchema.index({ adminUser: 1 });
adminAssignmentSchema.index({ vendor: 1 });
adminAssignmentSchema.index({ adminUser: 1, vendor: 1 }, { unique: true });
adminAssignmentSchema.index({ isActive: 1 });

// Method to deactivate assignment
adminAssignmentSchema.methods.deactivate = function () {
  this.isActive = false;
  return this.save();
};

// Method to activate assignment
adminAssignmentSchema.methods.activate = function () {
  this.isActive = true;
  return this.save();
};

// Static method to get assigned vendors for an admin
adminAssignmentSchema.statics.getAssignedVendors = async function (adminUserId) {
  return this.find({ adminUser: adminUserId, isActive: true }).populate('vendor');
};

// Static method to get assigned admin for a vendor
adminAssignmentSchema.statics.getAssignedAdmin = async function (vendorId) {
  return this.findOne({ vendor: vendorId, isActive: true }).populate('adminUser');
};

// Static method to check if admin is assigned to vendor
adminAssignmentSchema.statics.isAssigned = async function (adminUserId, vendorId) {
  const count = await this.countDocuments({
    adminUser: adminUserId,
    vendor: vendorId,
    isActive: true,
  });
  return count > 0;
};

const AdminAssignment = mongoose.model('AdminAssignment', adminAssignmentSchema);

export default AdminAssignment;
