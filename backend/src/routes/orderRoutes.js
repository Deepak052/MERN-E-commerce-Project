import express from 'express';
import {
  checkoutOrder,
  verifyPaymentSignature,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  refundOrder,
} from '../controllers/orderController.js';
import { protect, adminMiddleware, vendorMiddleware, requirePermission } from '../middleware/authMiddleware.js';

const router = express.Router();

// Customer checkout & verification
router.post('/checkout', protect, checkoutOrder);
router.post('/verify', protect, verifyPaymentSignature);
router.get('/my-orders', protect, getMyOrders);

// Admin console order operations
router.get('/', protect, adminMiddleware, getAllOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id/status', protect, vendorMiddleware, requirePermission('orders', 'update'), updateOrderStatus);
router.post('/:id/refund', protect, adminMiddleware, refundOrder);

export default router;
