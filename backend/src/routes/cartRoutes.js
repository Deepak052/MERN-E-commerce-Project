import express from 'express';
import { getCart, updateCart, mergeCart } from '../controllers/cartController.js';
import { applyCouponCode } from '../controllers/couponController.js';
import { protect } from '../middleware/authMiddleware.js';
import { couponLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Cart Operations
router.get('/', protect, getCart);
router.put('/', protect, updateCart);
router.post('/merge', protect, mergeCart);

// Applying coupons to cart
router.post('/apply-coupon', protect, couponLimiter, applyCouponCode);

export default router;
