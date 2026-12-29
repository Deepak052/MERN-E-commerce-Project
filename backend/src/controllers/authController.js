import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import AdminUser from '../models/AdminUser.js';
import { TokenService } from '../services/TokenService.js';
import { OtpService } from '../services/OtpService.js';

/**
 * Generate Access & Refresh tokens, set HttpOnly cookie
 */
const sendTokenResponse = async (user, userType, status, req, res, extraJson = {}) => {
  const accessToken = TokenService.generateAccessToken(user._id, userType, user.role);
  const refreshToken = await TokenService.createSession(
    user._id,
    userType,
    req.ip || '',
    req.headers['user-agent'] || ''
  );

  // Set HttpOnly cookie for refresh token security (cross-site safe in production)
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.status(status).json({
    _id: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
    accessToken,
    refreshToken,
    ...extraJson,
  });
};

// @desc    Register a new customer account
// @route   POST /api/v1/auth/customer/register
// @access  Public
export const customerRegister = asyncHandler(async (req, res) => {
  const { name, email, password, otp } = req.body;

  if (!name || !email || !password || !otp) {
    res.status(400);
    throw new Error('Please specify name, email, password, and verification OTP');
  }

  // 1. Verify signup OTP code
  const cleanEmail = email.trim().toLowerCase();
  await OtpService.verifyOtp(cleanEmail, otp.trim(), 'signup');

  // 2. Check duplicate customer accounts
  const exists = await User.findOne({ email: cleanEmail });
  if (exists) {
    res.status(400);
    throw new Error('An account with this email is already registered.');
  }

  // 3. Create customer account
  const customer = await User.create({
    name: name.trim(),
    email: cleanEmail,
    passwordHash: password, // pre-save hashes this
    role: 'customer',
    isEmailVerified: true,
  });

  await sendTokenResponse(customer, 'customer', 201, req, res);
});

// @desc    Customer login
// @route   POST /api/v1/auth/customer/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const cleanEmail = email.trim().toLowerCase();
  const customer = await User.findOne({ email: cleanEmail });
  if (customer && (await customer.matchPassword(password))) {
    if (!customer.isEmailVerified) {
      res.status(400);
      throw new Error('Please verify your email before logging in.');
    }

    await sendTokenResponse(customer, 'customer', 200, req, res);
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Admin / Partner login
// @route   POST /api/v1/auth/partner/login
// @access  Public
export const vendorLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const cleanEmail = email.trim().toLowerCase();
  const admin = await AdminUser.findOne({ email: cleanEmail });
  if (admin && (await admin.matchPassword(password))) {
    if (!admin.isActive) {
      res.status(403);
      throw new Error('Administrative account is deactivated.');
    }

    await sendTokenResponse(admin, 'admin', 200, req, res, {
      permissions: admin.permissions || [],
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Staff / Employee login (Legacy redirect)
// @route   POST /api/v1/auth/admin/login
// @access  Public
export const adminLogin = vendorLogin;

// @desc    SuperAdmin login
// @route   POST /api/v1/auth/superadmin/login
// @access  Public
export const superadminLogin = vendorLogin;

// @desc    Refresh JWT session
// @route   POST /api/v1/auth/refresh
// @access  Public
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!token) {
    res.status(400);
    throw new Error('Refresh token is required');
  }

  try {
    const result = await TokenService.refreshAccessToken(token);
    res.json(result);
  } catch (error) {
    res.status(401);
    throw new Error(error.message || 'Refresh failed.');
  }
});

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
  };
};

// @desc    Revoke current refresh session (Sign out)
// @route   POST /api/v1/auth/logout
// @access  Public
export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  if (token) {
    await TokenService.revokeSession(token);
  }

  res.clearCookie('refreshToken', getCookieOptions());
  res.json({ success: true, message: 'Session logged out successfully.' });
});

// @desc    Revoke all sessions/devices for user
// @route   POST /api/v1/auth/logout-all
// @access  Private
export const logoutAll = asyncHandler(async (req, res) => {
  await TokenService.revokeAllUserSessions(req.user._id);
  res.clearCookie('refreshToken', getCookieOptions());
  res.json({ success: true, message: 'All active sessions and devices logged out successfully.' });
});

// @desc    Send OTP to email/phone
// @route   POST /api/v1/auth/send-otp
// @access  Public
export const sendOtp = asyncHandler(async (req, res) => {
  const { identifier, purpose } = req.body;

  if (!identifier || !purpose) {
    res.status(400);
    throw new Error('Please specify identifier and OTP purpose (signup, reset-password, login)');
  }

  await OtpService.sendOtp(identifier, purpose);
  res.json({ success: true, message: 'Verification OTP sent successfully.' });
});

// @desc    Verify OTP code
// @route   POST /api/v1/auth/verify-otp
// @access  Public
export const verifyOtp = asyncHandler(async (req, res) => {
  const { identifier, otp, purpose } = req.body;

  if (!identifier || !otp || !purpose) {
    res.status(400);
    throw new Error('Please specify identifier, otp, and purpose');
  }

  await OtpService.verifyOtp(identifier, otp, purpose);
  res.json({ success: true, message: 'OTP verified successfully.' });
});

// @desc    Customer Request Password Reset OTP
// @route   POST /api/v1/auth/customer/forgot-password
// @access  Public
export const customerForgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    res.status(400);
    throw new Error('Email is required.');
  }

  const cleanEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: cleanEmail });
  if (!user) {
    res.status(404);
    throw new Error('No account found with this email.');
  }

  await OtpService.sendOtp(cleanEmail, 'reset-password');
  res.json({ success: true, message: 'Password reset OTP sent to email.' });
});

// @desc    Customer Reset Password
// @route   POST /api/v1/auth/customer/reset-password
// @access  Public
export const customerResetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    res.status(400);
    throw new Error('Email, OTP, and newPassword are required.');
  }

  // Verify reset OTP
  const cleanEmail = email.trim().toLowerCase();
  await OtpService.verifyOtp(cleanEmail, otp.trim(), 'reset-password');

  const user = await User.findOne({ email: cleanEmail });
  if (!user) {
    res.status(404);
    throw new Error('User not found.');
  }

  user.passwordHash = newPassword; // pre-save hashes this
  await user.save();

  res.json({ success: true, message: 'Password successfully updated.' });
});

// @desc    Get current user profile details
// @route   GET /api/v1/auth/profile
// @access  Private
export const getProfile = asyncHandler(async (req, res) => {
  res.json(req.user);
});

// @desc    Update current user profile details
// @route   PUT /api/v1/auth/profile
// @access  Private
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, password } = req.body;
  const Model = req.userType === 'admin' ? AdminUser : User;
  const account = await Model.findById(req.user._id);

  if (!account) {
    res.status(404);
    throw new Error('Account not found.');
  }

  if (name !== undefined && name.trim()) {
    account.name = name.trim();
  }

  if (req.userType !== 'admin' && phone !== undefined) {
    account.phone = phone.trim();
  }

  if (password) {
    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long.');
    }
    account.passwordHash = password; // pre-save hashes this
  }

  await account.save();

  res.json({
    _id: account._id,
    name: account.name,
    email: account.email,
    phone: account.phone || '',
    role: account.role,
    ...(req.userType === 'admin' ? { permissions: account.permissions || [] } : {}),
  });
});

// @desc    Get saved addresses for logged-in customer
// @route   GET /api/v1/auth/addresses
// @access  Private
export const getAddresses = asyncHandler(async (req, res) => {
  if (req.userType === 'admin') {
    return res.json([]);
  }
  const user = await User.findById(req.user._id).select('addresses');
  res.json(user?.addresses || []);
});

// @desc    Add a new saved address
// @route   POST /api/v1/auth/addresses
// @access  Private (Customer)
export const addAddress = asyncHandler(async (req, res) => {
  if (req.userType === 'admin') {
    res.status(403);
    throw new Error('Saved addresses are available for customer accounts only.');
  }

  const { label, fullName, line1, line2, city, state, pincode, country, phone, isDefault } = req.body;

  if (!line1 || !city || !state || !pincode) {
    res.status(400);
    throw new Error('Street address, city, state, and pincode are required.');
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('Customer account not found.');
  }

  const shouldBeDefault = Boolean(isDefault) || user.addresses.length === 0;
  if (shouldBeDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  user.addresses.push({
    label: label?.trim() || 'Home',
    fullName: fullName?.trim() || user.name,
    line1: line1.trim(),
    line2: line2?.trim() || '',
    city: city.trim(),
    state: state.trim(),
    pincode: pincode.trim(),
    country: country?.trim() || 'India',
    phone: phone?.trim() || user.phone || '',
    isDefault: shouldBeDefault,
  });

  await user.save();
  res.status(201).json(user.addresses);
});

// @desc    Update a saved address
// @route   PUT /api/v1/auth/addresses/:addressId
// @access  Private (Customer)
export const updateAddress = asyncHandler(async (req, res) => {
  if (req.userType === 'admin') {
    res.status(403);
    throw new Error('Saved addresses are available for customer accounts only.');
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('Customer account not found.');
  }

  const address = user.addresses.id(req.params.addressId);
  if (!address) {
    res.status(404);
    throw new Error('Saved address not found.');
  }

  const { label, fullName, line1, line2, city, state, pincode, country, phone, isDefault } = req.body;

  if (label !== undefined) address.label = label.trim() || 'Home';
  if (fullName !== undefined) address.fullName = fullName.trim();
  if (line1 !== undefined) address.line1 = line1.trim();
  if (line2 !== undefined) address.line2 = line2.trim();
  if (city !== undefined) address.city = city.trim();
  if (state !== undefined) address.state = state.trim();
  if (pincode !== undefined) address.pincode = pincode.trim();
  if (country !== undefined) address.country = country.trim() || 'India';
  if (phone !== undefined) address.phone = phone.trim();

  if (isDefault === true) {
    user.addresses.forEach((addr) => {
      addr.isDefault = addr._id.toString() === address._id.toString();
    });
  } else if (isDefault === false) {
    address.isDefault = false;
  }

  await user.save();
  res.json(user.addresses);
});

// @desc    Delete a saved address
// @route   DELETE /api/v1/auth/addresses/:addressId
// @access  Private (Customer)
export const deleteAddress = asyncHandler(async (req, res) => {
  if (req.userType === 'admin') {
    res.status(403);
    throw new Error('Saved addresses are available for customer accounts only.');
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('Customer account not found.');
  }

  const address = user.addresses.id(req.params.addressId);
  if (!address) {
    res.status(404);
    throw new Error('Saved address not found.');
  }

  const wasDefault = address.isDefault;
  address.deleteOne();

  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  res.json(user.addresses);
});
