import express from 'express';
import { getHomeLayout, getAdminBanners, createBanner, updateBanner, deleteBanner } from '../controllers/layoutController.js';
import { protect, adminMiddleware } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

import { cache, invalidateCache } from '../middleware/cacheMiddleware.js';

const router = express.Router();

// Public route for the frontend homepage
router.get('/home', cache(300), getHomeLayout);

// Admin routes for banner management
router.route('/banners')
  .get(protect, adminMiddleware, getAdminBanners)
  .post(protect, adminMiddleware, invalidateCache(['*layout*']), upload.single('image'), createBanner);

router.route('/banners/:id')
  .put(protect, adminMiddleware, invalidateCache(['*layout*']), upload.single('image'), updateBanner)
  .delete(protect, adminMiddleware, invalidateCache(['*layout*']), deleteBanner);

export default router;
