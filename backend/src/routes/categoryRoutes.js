import express from 'express';
import { createCategory, updateCategory, deleteCategory, getCategories } from '../controllers/categoryController.js';
import { protect, adminMiddleware } from '../middleware/authMiddleware.js';

import { upload } from '../config/cloudinary.js';

import { cache, invalidateCache } from '../middleware/cacheMiddleware.js';

const router = express.Router();

// Public route to fetch all configured categories independently
router.route('/').get(cache(120), getCategories);

// Admin routes for category management
router.route('/')
  .post(protect, adminMiddleware, invalidateCache(['*categories*', '*layout*']), upload.fields([
    { name: 'banner', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
    { name: 'icon', maxCount: 1 }
  ]), createCategory);

router.route('/:id')
  .put(protect, adminMiddleware, invalidateCache(['*categories*', '*layout*']), upload.fields([
    { name: 'banner', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
    { name: 'icon', maxCount: 1 }
  ]), updateCategory)
  .delete(protect, adminMiddleware, invalidateCache(['*categories*', '*layout*']), deleteCategory);

export default router;
