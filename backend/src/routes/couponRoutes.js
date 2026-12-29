import express from 'express';
import {
  createCoupon,
  getCoupons,
  updateCoupon,
  deleteCoupon,
  applyCouponCode,
} from '../controllers/couponController.js';
import { protect, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Customer coupon applying
router.post('/apply', protect, applyCouponCode);

// Admin console coupon CRUD
router.get('/', protect, adminMiddleware, getCoupons);
router.post('/', protect, adminMiddleware, createCoupon);
router.put('/:id', protect, adminMiddleware, updateCoupon);
router.delete('/:id', protect, adminMiddleware, deleteCoupon);

export default router;
