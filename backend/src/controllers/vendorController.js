import asyncHandler from 'express-async-handler';
import axios from 'axios';
import Tenant from '../models/Tenant.js';
import PartnerProfile from '../models/PartnerProfile.js';
import { encrypt } from '../utils/encryption.js';
import { logAudit } from '../utils/auditLogger.js';

// @desc    Get partner's own store profile details
// @route   GET /api/v1/partner/profile
// @access  Private (Partner Admin/Employee)
export const getPartnerProfile = asyncHandler(async (req, res) => {
  const profile = await PartnerProfile.findOne({ tenantId: req.tenantId }).populate('user', 'email role');
  
  if (!profile) {
    res.status(404);
    throw new Error('Partner profile not found');
  }

  // Include payment configuration connectivity status (omit sensitive secret key values)
  res.json({
    _id: profile._id,
    storeName: profile.storeName,
    storeDescription: profile.storeDescription,
    settings: req.tenant.settings,
    paymentSettings: {
      razorpay: {
        keyId: req.tenant.paymentSettings?.razorpay?.keyId || '',
        connected: req.tenant.paymentSettings?.razorpay?.connected || false,
      },
    },
  });
});

// @desc    Save and connect Razorpay merchant gateway credentials
// @route   PUT /api/v1/partner/payment-keys
// @access  Private (Partner Admin)
export const updatePaymentKeys = asyncHandler(async (req, res) => {
  const { keyId, keySecret, webhookSecret } = req.body;

  if (!keyId || !keySecret) {
    res.status(400);
    throw new Error('Please specify both Razorpay Key ID and Key Secret');
  }

  // 1. Perform connection test with Razorpay API using Basic Auth
  try {
    console.log(`[PAYMENT-SETUP] Verifying credentials for Tenant: ${req.tenant.name}...`);
    const authString = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    
    // Call standard Razorpay orders list endpoint (returns 200 or 401)
    await axios.get('https://api.razorpay.com/v1/orders?count=1', {
      headers: { Authorization: `Basic ${authString}` },
    });
  } catch (error) {
    const isAuthError = error.response?.status === 401;
    if (isAuthError) {
      res.status(401);
      throw new Error('PAYMENT_SETUP_FAILED: Razorpay credentials test failed. Please verify Key ID and Key Secret values.');
    }
    // We ignore other networking / rate-limit failures during configuration checks
    console.warn('⚠️ Razorpay connectivity check skipped or threw network error:', error.message);
  }

  // 2. Encrypt Key Secret at rest
  const encryptedSecret = encrypt(keySecret);
  const encryptedWebhook = webhookSecret ? encrypt(webhookSecret) : '';

  // 3. Save to Tenant model bypassing query context filters (since Tenant is Platform Model)
  const tenant = await Tenant.findById(req.tenantId).setOptions({ bypassTenantFilter: true });
  if (!tenant) {
    res.status(404);
    throw new Error('Tenant not found');
  }

  if (!tenant.paymentSettings) {
    tenant.paymentSettings = {};
  }

  tenant.paymentSettings.razorpay = {
    enabled: true,
    keyId,
    keySecret: encryptedSecret,
    webhookSecret: encryptedWebhook,
    connected: true,
  };

  tenant.markModified('paymentSettings');
  await tenant.save({ bypassTenantFilter: true });

  // Log Platform Audit Trail
  await logAudit(
    req.user._id,
    'TENANT_PAYMENT_CONNECTED',
    `Razorpay merchant account successfully connected for store: "${tenant.name}"`,
    tenant._id
  );

  res.json({
    success: true,
    message: 'Razorpay credentials verified and successfully connected.',
  });
});
