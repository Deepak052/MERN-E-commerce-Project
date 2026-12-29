import express from 'express';
import {
  customerRegister,
  login,
  vendorLogin,
  adminLogin,
  superadminLogin,
  refresh,
  logout,
  logoutAll,
  sendOtp,
  verifyOtp,
  customerForgotPassword,
  customerResetPassword,
  getProfile,
  updateProfile,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
} from '../controllers/authController.js';
import { googleAuth } from '../controllers/googleAuthController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authLimiter, otpLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Customer Auth
router.post('/customer/register', authLimiter, customerRegister);
router.post('/customer/login', authLimiter, login);
router.post('/google', authLimiter, googleAuth);
router.post('/customer/forgot-password', otpLimiter, customerForgotPassword);
router.post('/customer/reset-password', authLimiter, customerResetPassword);

// Administrative Auth (Superadmin, Admin, Employee)
router.post('/partner/login', authLimiter, vendorLogin);
router.post('/admin/login', authLimiter, adminLogin);
router.post('/superadmin/login', authLimiter, superadminLogin);

// Token & Session operations
router.post('/refresh', refresh);
router.post('/logout', logout);
router.post('/logout-all', protect, logoutAll);

// Verification OTP operations
router.post('/send-otp', otpLimiter, sendOtp);
router.post('/verify-otp', authLimiter, verifyOtp);

// User Profile lookup & update
router.route('/profile').get(protect, getProfile).put(protect, updateProfile);

// Customer Saved Addresses CRUD
router.route('/addresses').get(protect, getAddresses).post(protect, addAddress);
router.route('/addresses/:addressId').put(protect, updateAddress).delete(protect, deleteAddress);

export default router;
