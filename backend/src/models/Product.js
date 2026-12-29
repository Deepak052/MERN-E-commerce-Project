import mongoose from 'mongoose';

const productVariantSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: true,
    trim: true,
  },
  barcode: {
    type: String,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  salePrice: {
    type: Number,
    min: 0,
  },
  costPrice: {
    type: Number,
    min: 0,
  },
  attributes: {
    type: Map,
    of: String, // e.g. { "color": "Blue", "size": "L" }
  },
  stock: {
    type: Number,
    default: 0,
    min: 0,
  },
  reservedStock: {
    type: Number,
    default: 0,
    min: 0,
  },
  lowStockThreshold: {
    type: Number,
    default: 5,
  },
  image: { type: String, default: '' },
  images: {
    type: [mongoose.Schema.Types.Mixed],
    default: [],
  },
  video: { type: String, default: '' },
  weight: { type: Number, default: 0 },
  dimensions: {
    length: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
  },
  warehouseStocks: [
    {
      warehouse: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Warehouse',
      },
      available: { type: Number, default: 0 },
      reserved: { type: Number, default: 0 },
    }
  ],
  isActive: {
    type: Boolean,
    default: true,
  },
  sortOrder: {
    type: Number,
    default: 0,
  }
});

const mediaItemSchema = new mongoose.Schema({
  url: { type: String, required: true },
  type: {
    type: String,
    enum: ['image', 'video', '360', 'youtube', 'vimeo', 'pdf'],
    default: 'image',
  },
  alt: { type: String, default: '' },
  priority: { type: Number, default: 0 },
});

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
    },
    features: {
      type: [String],
      default: [],
    },
    highlights: {
      type: [String],
      default: [],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
    },
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
    },
    
    // Core pricing (fallback/default)
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: 0,
    },
    discountPrice: {
      type: Number,
      min: 0,
    },
    costPrice: {
      type: Number,
      min: 0,
    },
    sku: {
      type: String,
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    hsnSacCode: {
      type: String,
      trim: true,
    },
    taxClass: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
    },
    visibility: {
      type: String,
      enum: ['public', 'hidden'],
      default: 'public',
    },
    
    // Media structures
    images: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    media: [mediaItemSchema], // Dynamic media array (S3/Cloudinary/Embeds)
    
    // Attributes
    attributes: {
      type: Map,
      of: mongoose.Schema.Types.Mixed, // Flexible specs { size: 'L', color: 'blue' }
      default: {},
    },
    
    specifications: {
      type: Map,
      of: String,
      default: {},
    },
    
    // Variants
    variants: [productVariantSchema],
    
    // SEO fields
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
    canonical: { type: String, trim: true },
    focusKeyword: { type: String, trim: true },
    keywords: { type: [String], default: [] },
    
    // Dimensions for shipping
    dimensions: {
      weight: { type: Number, default: 0 }, // in kg
      length: { type: Number, default: 0 }, // in cm
      width: { type: Number, default: 0 },
      height: { type: Number, default: 0 },
    },
    
    // Marketing & recommendations relationships
    crossSell: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    upsell: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    relatedProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    similarProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    frequentlyBoughtTogether: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    recommendedProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    accessories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    
    isActive: {
      type: Boolean,
      default: true,
    },
    ratingsAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Pre-validate hook to generate slug from name if not provided
productSchema.pre('validate', function (next) {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    if (!this.slug) {
      this.slug = `product-${Math.random().toString(36).substring(2, 8)}`;
    }
  }
  next();
});

// Text Index for full-text search
productSchema.index({ name: 'text', description: 'text', shortDescription: 'text' });

const Product = mongoose.model('Product', productSchema);
export default Product;
