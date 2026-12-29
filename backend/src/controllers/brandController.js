import asyncHandler from 'express-async-handler';
import Brand from '../models/Brand.js';
import { sendSuccess } from '../utils/response.js';

export const getBrands = asyncHandler(async (req, res) => {
  const brands = await Brand.find({}).sort({ createdAt: -1 });
  res.json(brands);
});

export const createBrand = asyncHandler(async (req, res) => {
  const { name, logo, banner, description, metaTitle, metaDescription } = req.body;
  if (!name) {
    res.status(400);
    throw new Error('Brand name is required');
  }

  const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
  const brand = await Brand.create({
    name,
    slug,
    logo,
    banner,
    description,
    metaTitle,
    metaDescription,
  });

  res.status(201).json(brand);
});

export const updateBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) {
    res.status(404);
    throw new Error('Brand not found');
  }

  const { name, logo, banner, description, metaTitle, metaDescription, featured, isActive } = req.body;
  if (name) {
    brand.name = name;
    brand.slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
  }
  if (logo !== undefined) brand.logo = logo;
  if (banner !== undefined) brand.banner = banner;
  if (description !== undefined) brand.description = description;
  if (metaTitle !== undefined) brand.metaTitle = metaTitle;
  if (metaDescription !== undefined) brand.metaDescription = metaDescription;
  if (featured !== undefined) brand.featured = featured;
  if (isActive !== undefined) brand.isActive = isActive;

  await brand.save();
  res.json(brand);
});

export const deleteBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) {
    res.status(404);
    throw new Error('Brand not found');
  }
  await brand.deleteOne();
  res.json({ message: 'Brand successfully removed' });
});
