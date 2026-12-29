import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { logAdminAction } from '../utils/auditLogger.js';

// Helper to generate slugs
const generateSlug = (name) => {
  if (!name) return `product-${Math.random().toString(36).substring(2, 8)}`;
  let slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // remove invalid chars
    .replace(/\s+/g, '-') // replace spaces with -
    .replace(/-+/g, '-'); // remove consecutive -
  if (!slug) {
    slug = `product-${Math.random().toString(36).substring(2, 8)}`;
  }
  return slug;
};

// @desc    Get products listing (paginated, searched, filtered)
// @route   GET /api/v1/products
// @access  Public
export const getProducts = asyncHandler(async (req, res) => {
  const pageSize = Number(req.query.limit) || 12;
  const page = Number(req.query.page) || 1;

  let query = { isActive: true };

  // Search filter
  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { description: { $regex: req.query.search, $options: 'i' } }
    ];
  }

  // Category filter
  if (req.query.category) {
    // Can search by slug or ID
    const cat = await Category.findOne({
      $or: [{ slug: req.query.category }, { _id: req.query.category }],
    });
    if (cat) {
      query.category = cat._id;
    }
  }

  // Price range filters
  if (req.query.minPrice || req.query.maxPrice) {
    query.price = {};
    if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
  }

  // Stock check filter
  if (req.query.inStock === 'true') {
    query.stock = { $gt: 0 };
  }

  const count = await Product.countDocuments(query);
  let selectQuery = Product.find(query)
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });

  const products = await selectQuery.limit(pageSize).skip(pageSize * (page - 1));

  res.json({
    products,
    page,
    pages: Math.ceil(count / pageSize),
    total: count,
  });
});

// @desc    Get trending products
// @route   GET /api/v1/products/trending
// @access  Public
export const getTrendingProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true })
    .sort({ ratingsAverage: -1, createdAt: -1 })
    .limit(10)
    .populate('category', 'name slug');
  res.json(products);
});

// @desc    Get latest products
// @route   GET /api/v1/products/latest
// @access  Public
export const getLatestProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(10)
    .populate('category', 'name slug');
  res.json(products);
});

// @desc    Get single product details
// @route   GET /api/v1/products/:id
// @access  Public
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }
  res.json(product);
});

// @desc    Create a product
// @route   POST /api/v1/products
// @access  Private (Admin or SuperAdmin)
export const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, discountPrice, category, stock, sku, attributes, images, specifications } = req.body;

  if (!name || !description || !price || !category) {
    res.status(400);
    throw new Error('Name, description, price, and category are required.');
  }

  console.log('createProduct req.body:', req.body);
  const slug = generateSlug(name);
  console.log('Generated slug:', slug);
  const slugExists = await Product.findOne({ slug });
  if (slugExists) {
    res.status(400);
    throw new Error('A product with a similar name already exists (slug collision).');
  }

  // Parse attributes if sent as a JSON string
  let parsedAttributes = attributes || {};
  if (typeof attributes === 'string') {
    try {
      parsedAttributes = JSON.parse(attributes);
    } catch (e) {
      parsedAttributes = {};
    }
  }

  // Parse specifications
  let parsedSpecs = specifications || {};
  if (typeof specifications === 'string') {
    try {
      parsedSpecs = JSON.parse(specifications);
    } catch (e) {
      parsedSpecs = {};
    }
  }

  // Parse images uploaded via Multer/Cloudinary or raw array
  let productImages = [];
  if (req.files && req.files.length > 0) {
    productImages = req.files.map((file) => file.path || file.url);
  } else if (Array.isArray(images)) {
    productImages = images;
  }

  const product = await Product.create({
    name,
    slug,
    description,
    category,
    price: Number(price),
    discountPrice: discountPrice ? Number(discountPrice) : undefined,
    sku: sku || `SKU-${Date.now().toString().slice(-6)}`,
    stock: Number(stock || 0),
    images: productImages,
    attributes: parsedAttributes,
    specifications: parsedSpecs,
    isActive: true,
  });

  // Log admin action
  await logAdminAction(req.user._id, 'PRODUCT_CREATED', 'Product', product._id, { name: product.name });

  res.status(201).json(product);
});

// @desc    Update a product
// @route   PUT /api/v1/products/:id
// @access  Private (Admin or SuperAdmin)
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  const { name, description, price, discountPrice, category, stock, sku, attributes, images, isActive, specifications } = req.body;

  if (name) {
    product.name = name;
    product.slug = generateSlug(name);
  }
  if (description) product.description = description;
  if (price !== undefined) product.price = Number(price);
  if (discountPrice !== undefined) product.discountPrice = discountPrice ? Number(discountPrice) : undefined;
  if (category) product.category = category;
  if (stock !== undefined) product.stock = Number(stock);
  if (sku) product.sku = sku;
  if (isActive !== undefined) product.isActive = Boolean(isActive);

  if (attributes) {
    let parsedAttributes = attributes;
    if (typeof attributes === 'string') {
      try {
        parsedAttributes = JSON.parse(attributes);
      } catch (e) {}
    }
    product.attributes = parsedAttributes;
  }

  if (specifications) {
    let parsedSpecs = specifications;
    if (typeof specifications === 'string') {
      try {
        parsedSpecs = JSON.parse(specifications);
      } catch (e) {}
    }
    product.specifications = parsedSpecs;
  }

  // Handle uploaded images
  if (req.files && req.files.length > 0) {
    const uploadedImages = req.files.map((file) => file.path || file.url);
    product.images = [...product.images, ...uploadedImages];
  } else if (Array.isArray(images)) {
    product.images = images;
  }

  const updatedProduct = await product.save();

  // Log admin action
  await logAdminAction(req.user._id, 'PRODUCT_UPDATED', 'Product', product._id, { name: product.name });

  res.json(updatedProduct);
});

// @desc    Delete a product
// @route   DELETE /api/v1/products/:id
// @access  Private (Admin or SuperAdmin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  await Product.deleteOne({ _id: product._id });

  // Log admin action
  await logAdminAction(req.user._id, 'PRODUCT_DELETED', 'Product', product._id, { name: product.name });

  res.json({ success: true, message: 'Product successfully deleted.' });
});
