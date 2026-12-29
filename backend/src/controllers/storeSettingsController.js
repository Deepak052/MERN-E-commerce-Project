import asyncHandler from 'express-async-handler';
import StoreSettings from '../models/StoreSettings.js';
import { encrypt, decrypt } from '../utils/encryption.js';
import { logAdminAction } from '../utils/auditLogger.js';

// @desc    Get store settings configuration
// @route   GET /api/v1/store-settings
// @access  Public
export const getStoreSettings = asyncHandler(async (req, res) => {
  let settings = await StoreSettings.findOne();

  if (!settings) {
    settings = await StoreSettings.create({
      storeName: 'ShopSphere Store',
      contactEmail: 'support@shopsphere.com',
      currency: 'INR',
      taxPercentage: 18,
      shippingFlatFee: 99,
      smsEnabled: false,
    });
  }

  // Enforce INR currency consistently
  if (settings.currency !== 'INR') {
    settings.currency = 'INR';
    await settings.save();
  }

  // Do NOT return the encrypted secret to the public/unauthorized view
  const responseData = settings.toObject();
  const hasEnvRazorpay = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  if (responseData.razorpayKeySecretEncrypted) {
    responseData.hasSecret = true;
    delete responseData.razorpayKeySecretEncrypted;
  } else {
    responseData.hasSecret = hasEnvRazorpay;
    if (!responseData.razorpayKeyId && hasEnvRazorpay) {
      responseData.razorpayKeyId = process.env.RAZORPAY_KEY_ID;
    }
  }
  responseData.razorpayConfigured = Boolean(responseData.razorpayKeyId && responseData.hasSecret);

  res.json(responseData);
});

// @desc    Update store settings configuration
// @route   PUT /api/v1/store-settings
// @access  Private (SuperAdmin only)
export const updateStoreSettings = asyncHandler(async (req, res) => {
  let settings = await StoreSettings.findOne();

  if (!settings) {
    settings = new StoreSettings();
  }

  const {
    storeName,
    logo,
    contactEmail,
    contactPhone,
    address,
    socialLinks,
    razorpayKeyId,
    razorpayKeySecret,
    smsEnabled,
    currency,
    taxPercentage,
    shippingFlatFee,
  } = req.body;

  if (storeName) settings.storeName = storeName;
  if (logo !== undefined) settings.logo = logo;
  if (contactEmail) settings.contactEmail = contactEmail;
  if (contactPhone !== undefined) settings.contactPhone = contactPhone;
  if (address !== undefined) settings.address = address;
  
  if (socialLinks) {
    settings.socialLinks = {
      facebook: socialLinks.facebook || '',
      instagram: socialLinks.instagram || '',
      twitter: socialLinks.twitter || '',
    };
  }

  if (razorpayKeyId !== undefined) settings.razorpayKeyId = razorpayKeyId;
  
  // Encrypt Secret Key before saving
  if (razorpayKeySecret) {
    settings.razorpayKeySecretEncrypted = encrypt(razorpayKeySecret);
  }

  if (smsEnabled !== undefined) settings.smsEnabled = Boolean(smsEnabled);
  if (currency) settings.currency = 'INR';
  if (taxPercentage !== undefined) settings.taxPercentage = Number(taxPercentage);
  if (shippingFlatFee !== undefined) settings.shippingFlatFee = Number(shippingFlatFee);

  await settings.save();

  // Log action to Audit trail
  await logAdminAction(
    req.user._id,
    'STORE_SETTINGS_UPDATED',
    'StoreSettings',
    settings._id,
    { storeName: settings.storeName }
  );

  const responseData = settings.toObject();
  if (responseData.razorpayKeySecretEncrypted) {
    responseData.hasSecret = true;
    delete responseData.razorpayKeySecretEncrypted;
  }

  res.json(responseData);
});
