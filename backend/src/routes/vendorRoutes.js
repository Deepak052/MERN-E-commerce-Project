import express from 'express';
import {
  getPartnerProfile,
  updatePaymentKeys,
} from '../controllers/vendorController.js';
import { protect, vendorMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Partner settings & profile configuration
router.get('/profile', protect, vendorMiddleware, getPartnerProfile);
router.put('/payment-keys', protect, vendorMiddleware, updatePaymentKeys);

export default router;
