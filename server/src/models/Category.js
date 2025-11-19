import mongoose from 'mongoose';
import slugify from 'slugify';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    icon: {
      type: String,
    },
    image: {
      type: String,
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
categorySchema.index({ slug: 1 }, { unique: true });
categorySchema.index({ name: 1 });
categorySchema.index({ parent: 1 });
categorySchema.index({ isActive: 1 });
categorySchema.index({ order: 1 });

// Virtual for subcategories
categorySchema.virtual('subcategories', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parent',
});

// Virtual for products count
categorySchema.virtual('productsCount', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'category',
  count: true,
});

// Pre-save middleware to generate slug
categorySchema.pre('save', async function (next) {
  if (this.isNew || this.isModified('name')) {
    if (!this.slug) {
      // Generate base slug from name
      let baseSlug = slugify(this.name, {
        lower: true,
        strict: true,
      });

      // Ensure slug is unique
      let slug = baseSlug;
      let counter = 1;

      while (await mongoose.models.Category.findOne({ slug, _id: { $ne: this._id } })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      this.slug = slug;
    }
  }

  next();
});

// Pre-remove middleware to handle subcategories
categorySchema.pre('deleteOne', { document: true, query: false }, async function (next) {
  // Check if category has subcategories
  const subcategoryCount = await mongoose.models.Category.countDocuments({
    parent: this._id,
  });

  if (subcategoryCount > 0) {
    throw new Error('Cannot delete category with subcategories');
  }

  // Check if category has products
  const productCount = await mongoose.models.Product.countDocuments({
    category: this._id,
  });

  if (productCount > 0) {
    throw new Error('Cannot delete category with products');
  }

  next();
});

// Method to check if category is parent
categorySchema.methods.isParent = async function () {
  const count = await mongoose.models.Category.countDocuments({
    parent: this._id,
  });
  return count > 0;
};

// Method to get all ancestors
categorySchema.methods.getAncestors = async function () {
  const ancestors = [];
  let current = this;

  while (current.parent) {
    current = await mongoose.models.Category.findById(current.parent);
    if (current) {
      ancestors.unshift(current);
    } else {
      break;
    }
  }

  return ancestors;
};

// Method to get all descendants
categorySchema.methods.getDescendants = async function () {
  const descendants = [];
  const children = await mongoose.models.Category.find({ parent: this._id });

  for (const child of children) {
    descendants.push(child);
    const childDescendants = await child.getDescendants();
    descendants.push(...childDescendants);
  }

  return descendants;
};

const Category = mongoose.model('Category', categorySchema);

export default Category;
