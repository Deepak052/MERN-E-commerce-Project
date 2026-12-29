import mongoose from 'mongoose';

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
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    description: {
      type: String,
    },
    banner: {
      type: String, // Banner Image URL
    },
    thumbnail: {
      type: String, // Thumbnail URL
    },
    featuredImage: {
      type: String, // Featured Image URL
    },
    icon: {
      type: String, // Icon URL
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    metaTitle: {
      type: String,
      trim: true,
    },
    metaDescription: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// Pre-validate hook to generate slug from name if not provided
categorySchema.pre('validate', function (next) {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    if (!this.slug) {
      this.slug = `category-${Math.random().toString(36).substring(2, 8)}`;
    }
  }
  next();
});

// Populate path helper
categorySchema.pre('find', function () {
  this.populate('parentCategory', 'name slug');
});

const Category = mongoose.model('Category', categorySchema);
export default Category;
