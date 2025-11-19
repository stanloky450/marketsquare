import mongoose from 'mongoose';

const subdomainSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subdomain name is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-z0-9-]+$/,
        'Subdomain can only contain lowercase letters, numbers, and hyphens',
      ],
      minlength: [3, 'Subdomain must be at least 3 characters'],
      maxlength: [50, 'Subdomain cannot exceed 50 characters'],
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'Vendor is required'],
      unique: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    customDomain: {
      type: String,
      trim: true,
      lowercase: true,
    },
    customDomainVerified: {
      type: Boolean,
      default: false,
    },
    sslEnabled: {
      type: Boolean,
      default: true,
    },
    redirectToCustomDomain: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
subdomainSchema.index({ name: 1 }, { unique: true });
subdomainSchema.index({ vendor: 1 }, { unique: true });
subdomainSchema.index({ active: 1 });
subdomainSchema.index({ customDomain: 1 }, { sparse: true });

// Reserved subdomains that cannot be used
const RESERVED_SUBDOMAINS = [
  'www',
  'api',
  'admin',
  'app',
  'mail',
  'ftp',
  'localhost',
  'webmail',
  'smtp',
  'pop',
  'ns1',
  'ns2',
  'cpanel',
  'whm',
  'webdisk',
  'blog',
  'forum',
  'shop',
  'store',
  'help',
  'support',
  'status',
  'dev',
  'staging',
  'test',
];

// Validation for reserved subdomains
subdomainSchema.pre('validate', function (next) {
  if (RESERVED_SUBDOMAINS.includes(this.name)) {
    next(new Error(`Subdomain '${this.name}' is reserved and cannot be used`));
  } else {
    next();
  }
});

// Method to activate subdomain
subdomainSchema.methods.activate = function () {
  this.active = true;
  return this.save();
};

// Method to deactivate subdomain
subdomainSchema.methods.deactivate = function () {
  this.active = false;
  return this.save();
};

// Method to verify custom domain
subdomainSchema.methods.verifyCustomDomain = function () {
  this.customDomainVerified = true;
  return this.save();
};

// Static method to check if subdomain is available
subdomainSchema.statics.isAvailable = async function (name) {
  if (RESERVED_SUBDOMAINS.includes(name.toLowerCase())) {
    return false;
  }

  const count = await this.countDocuments({ name: name.toLowerCase() });
  return count === 0;
};

// Static method to find by name
subdomainSchema.statics.findByName = function (name) {
  return this.findOne({ name: name.toLowerCase(), active: true }).populate('vendor');
};

// Static method to find by custom domain
subdomainSchema.statics.findByCustomDomain = function (domain) {
  return this.findOne({
    customDomain: domain.toLowerCase(),
    customDomainVerified: true,
    active: true,
  }).populate('vendor');
};

const Subdomain = mongoose.model('Subdomain', subdomainSchema);

export default Subdomain;
