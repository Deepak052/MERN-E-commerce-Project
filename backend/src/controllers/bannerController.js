import asyncHandler from 'express-async-handler';
import Banner from '../models/Banner.js';
import { logAdminAction } from '../utils/auditLogger.js';

// @desc    Get all configured banners
// @route   GET /api/v1/banners
// @access  Public
export const getBanners = asyncHandler(async (req, res) => {
  const banners = await Banner.find({ isActive: true }).sort({ sortOrder: 1 });
  res.json(banners);
});

// @desc    Create a banner
// @route   POST /api/v1/banners
// @access  Private (Admin or SuperAdmin)
export const createBanner = asyncHandler(async (req, res) => {
  const { image, title, link, position, sortOrder, isActive } = req.body;

  let imageUrl = image || '';
  if (req.file) {
    imageUrl = req.file.path || req.file.url;
  }

  if (!imageUrl || !link) {
    res.status(400);
    throw new Error('Banner image and redirect link are required.');
  }

  const banner = await Banner.create({
    image: imageUrl,
    title: title || '',
    link,
    position: position || 'hero',
    sortOrder: Number(sortOrder || 0),
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  // Log admin action
  await logAdminAction(req.user._id, 'BANNER_CREATED', 'Banner', banner._id, { link: banner.link });

  res.status(201).json(banner);
});

// @desc    Update a banner
// @route   PUT /api/v1/banners/:id
// @access  Private (Admin or SuperAdmin)
export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);

  if (!banner) {
    res.status(404);
    throw new Error('Banner not found.');
  }

  const { image, title, link, position, sortOrder, isActive } = req.body;

  if (req.file) {
    banner.image = req.file.path || req.file.url;
  } else if (image !== undefined) {
    banner.image = image;
  }

  if (title !== undefined) banner.title = title;
  if (link !== undefined) banner.link = link;
  if (position !== undefined) banner.position = position;
  if (sortOrder !== undefined) banner.sortOrder = Number(sortOrder);
  if (isActive !== undefined) banner.isActive = Boolean(isActive);

  const updated = await banner.save();

  // Log admin action
  await logAdminAction(req.user._id, 'BANNER_UPDATED', 'Banner', banner._id, { link: banner.link });

  res.json(updated);
});

// @desc    Delete a banner
// @route   DELETE /api/v1/banners/:id
// @access  Private (Admin or SuperAdmin)
export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);

  if (!banner) {
    res.status(404);
    throw new Error('Banner not found.');
  }

  await Banner.deleteOne({ _id: banner._id });

  // Log admin action
  await logAdminAction(req.user._id, 'BANNER_DELETED', 'Banner', banner._id, { link: banner.link });

  res.json({ success: true, message: 'Banner removed successfully.' });
});
