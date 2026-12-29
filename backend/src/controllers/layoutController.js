import asyncHandler from 'express-async-handler';
import Banner from '../models/Banner.js';
import Category from '../models/Category.js';

// Simple in-memory cache for the layout to save DB queries
let layoutCache = {
  data: null,
  timestamp: 0,
};

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes in milliseconds

// Helper block to clear cache when admins make changes
const clearLayoutCache = () => {
  layoutCache.data = null;
  layoutCache.timestamp = 0;
};

// @desc    Get dynamic homepage layout (Banners & Categories)
// @route   GET /api/layout/home
// @access  Public
export const getHomeLayout = asyncHandler(async (req, res) => {
  // Check if we have a valid cache
  const now = Date.now();
  if (layoutCache.data && now - layoutCache.timestamp < CACHE_TTL) {
    return res.json(layoutCache.data);
  }

  const currentDate = new Date();

  // Fetch active banners and categories in parallel using Promise.all
  const [banners, categories] = await Promise.all([
    Banner.find({
      isActive: true,
      $or: [
        { startDate: { $exists: false }, endDate: { $exists: false } },
        { startDate: null, endDate: null },
        { startDate: { $lte: currentDate }, endDate: { $gte: currentDate } },
        { startDate: { $lte: currentDate }, endDate: { $exists: false } },
        { startDate: { $exists: false }, endDate: { $gte: currentDate } },
      ],
    }).sort({ priority: 1, createdAt: -1 }),
    Category.find({ isActive: true }).sort({ createdAt: 1 })
  ]);

  // Group banners by type/position for easier frontend consumption
  const groupedBanners = banners.reduce(
    (acc, banner) => {
      const key =
        banner.type ||
        (banner.position === 'promo'
          ? 'promo_bar'
          : banner.position === 'nav'
          ? 'nav_link'
          : 'hero_slider');
      if (!acc[key]) acc[key] = [];
      acc[key].push(banner);
      return acc;
    },
    { promo_bar: [], nav_link: [], hero_slider: [] }
  );

  // Construct the finalized layout object
  const layoutData = {
    promoBanners: groupedBanners.promo_bar,
    navLinks: groupedBanners.nav_link,
    heroSliders: groupedBanners.hero_slider,
    visualCategories: categories,
  };

  // Set the cache
  layoutCache.data = layoutData;
  layoutCache.timestamp = now;

  res.json(layoutData);
});

export const getAdminBanners = asyncHandler(async (req, res) => {
  const banners = await Banner.find({}).sort({ priority: 1, createdAt: -1 });
  res.json(banners);
});

// @desc    Create a new banner
// @route   POST /api/layout/banners
// @access  Private/Admin
export const createBanner = asyncHandler(async (req, res) => {
  const { type, title, subtitle, discountPercent, link, isActive, priority, startDate, endDate } = req.body;
  
  if (!type || !link) {
    res.status(400);
    throw new Error('Type and Link are required fields for a banner');
  }

  // Handle image upload from multer
  const image = req.file ? {
    public_id: req.file.filename,
    url: req.file.path
  } : undefined;

  const banner = await Banner.create({
    type,
    title,
    subtitle,
    discountPercent,
    link,
    isActive,
    priority,
    startDate,
    endDate,
    image,
  });

  clearLayoutCache(); // Invalidate cache so changes reflect immediately
  res.status(201).json(banner);
});

// @desc    Update a banner
// @route   PUT /api/layout/banners/:id
// @access  Private/Admin
export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  
  if (!banner) {
    res.status(404);
    throw new Error('Banner not found');
  }

  const { type, title, subtitle, discountPercent, link, isActive, priority, startDate, endDate } = req.body;

  banner.type = type || banner.type;
  banner.title = title !== undefined ? title : banner.title;
  banner.subtitle = subtitle !== undefined ? subtitle : banner.subtitle;
  banner.discountPercent = discountPercent !== undefined ? discountPercent : banner.discountPercent;
  banner.link = link || banner.link;
  banner.isActive = isActive !== undefined ? isActive : banner.isActive;
  banner.priority = priority !== undefined ? priority : banner.priority;
  banner.startDate = startDate !== undefined ? startDate : banner.startDate;
  banner.endDate = endDate !== undefined ? endDate : banner.endDate;

  // Update image if a new one is uploaded
  if (req.file) {
    banner.image = {
      public_id: req.file.filename,
      url: req.file.path
    };
  }

  const updatedBanner = await banner.save();
  clearLayoutCache(); // Invalidate cache
  res.json(updatedBanner);
});

// @desc    Delete a banner
// @route   DELETE /api/layout/banners/:id
// @access  Private/Admin
export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  
  if (!banner) {
    res.status(404);
    throw new Error('Banner not found');
  }

  await banner.deleteOne();
  clearLayoutCache(); // Invalidate cache
  res.json({ message: 'Banner removed successfully' });
});
