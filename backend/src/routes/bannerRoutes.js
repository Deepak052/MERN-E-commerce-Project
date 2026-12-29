import express from 'express';
import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} from '../controllers/bannerController.js';
import { protect, adminMiddleware } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// Publicly read banners
router.get('/', getBanners);

// Admin banner management CRUD
router.post('/', protect, adminMiddleware, upload.single('image'), createBanner);
router.put('/:id', protect, adminMiddleware, upload.single('image'), updateBanner);
router.delete('/:id', protect, adminMiddleware, deleteBanner);

export default router;
