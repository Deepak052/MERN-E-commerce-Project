import asyncHandler from 'express-async-handler';
import Category from '../models/Category.js';
import { logAdminAction } from '../utils/auditLogger.js';

// @desc    Create a category
// @route   POST /api/v1/categories
// @access  Private (Admin or SuperAdmin)
export const createCategory = asyncHandler(async (req, res) => {
  const { name, slug, parentCategory, isActive, banner, thumbnail, icon } = req.body;

  if (!name || !slug) {
    res.status(400);
    throw new Error('Name and URL Slug are required.');
  }

  const categoryExists = await Category.findOne({ slug: slug.toLowerCase().trim() });
  if (categoryExists) {
    res.status(400);
    throw new Error('A category with this slug already exists.');
  }

  let bannerUrl = banner || '';
  let thumbnailUrl = thumbnail || '';
  let iconUrl = icon || '';

  if (req.files) {
    if (req.files.banner && req.files.banner[0]) {
      bannerUrl = req.files.banner[0].path || req.files.banner[0].secure_url || req.files.banner[0].url;
    }
    if (req.files.thumbnail && req.files.thumbnail[0]) {
      thumbnailUrl = req.files.thumbnail[0].path || req.files.thumbnail[0].secure_url || req.files.thumbnail[0].url;
    }
    if (req.files.icon && req.files.icon[0]) {
      iconUrl = req.files.icon[0].path || req.files.icon[0].secure_url || req.files.icon[0].url;
    }
  }

  const category = await Category.create({
    name,
    slug: slug.toLowerCase().trim(),
    parentCategory: parentCategory || null,
    banner: bannerUrl,
    thumbnail: thumbnailUrl,
    icon: iconUrl,
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  // Log admin action
  await logAdminAction(req.user._id, 'CATEGORY_CREATED', 'Category', category._id, { name: category.name });

  res.status(201).json(category);
});

// @desc    Update a category
// @route   PUT /api/v1/categories/:id
// @access  Private (Admin or SuperAdmin)
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Category not found.');
  }

  const { name, slug, parentCategory, isActive, banner, thumbnail, icon } = req.body;

  category.name = name || category.name;
  if (slug) category.slug = slug.toLowerCase().trim();
  if (parentCategory !== undefined) category.parentCategory = parentCategory || null;
  if (isActive !== undefined) category.isActive = Boolean(isActive);

  if (req.files) {
    if (req.files.banner && req.files.banner[0]) {
      category.banner = req.files.banner[0].path || req.files.banner[0].secure_url || req.files.banner[0].url;
    } else if (banner !== undefined) {
      category.banner = banner;
    }
    if (req.files.thumbnail && req.files.thumbnail[0]) {
      category.thumbnail = req.files.thumbnail[0].path || req.files.thumbnail[0].secure_url || req.files.thumbnail[0].url;
    } else if (thumbnail !== undefined) {
      category.thumbnail = thumbnail;
    }
    if (req.files.icon && req.files.icon[0]) {
      category.icon = req.files.icon[0].path || req.files.icon[0].secure_url || req.files.icon[0].url;
    } else if (icon !== undefined) {
      category.icon = icon;
    }
  } else {
    if (banner !== undefined) category.banner = banner;
    if (thumbnail !== undefined) category.thumbnail = thumbnail;
    if (icon !== undefined) category.icon = icon;
  }

  const updated = await category.save();

  // Log admin action
  await logAdminAction(req.user._id, 'CATEGORY_UPDATED', 'Category', category._id, { name: category.name });

  res.json(updated);
});

// @desc    Delete a category
// @route   DELETE /api/v1/categories/:id
// @access  Private (Admin or SuperAdmin)
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Category not found.');
  }

  await Category.deleteOne({ _id: category._id });

  // Log admin action
  await logAdminAction(req.user._id, 'CATEGORY_DELETED', 'Category', category._id, { name: category.name });

  res.json({ success: true, message: 'Category removed successfully.' });
});

// @desc    Get all categories
// @route   GET /api/v1/categories
// @access  Public
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({}).populate('parentCategory', 'name slug').sort({ name: 1 });
  res.json(categories);
});
