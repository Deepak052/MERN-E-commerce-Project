import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import AdminUser from '../models/AdminUser.js';

// @desc    Get all customers (Admin console list)
// @route   GET /api/v1/users
// @access  Private (Admin or SuperAdmin)
export const getAllUsers = asyncHandler(async (req, res) => {
  const customers = await User.find({}).select('-passwordHash').sort({ createdAt: -1 });
  res.json(customers);
});

// @desc    Get customer by ID
// @route   GET /api/v1/users/:id
// @access  Private (Admin or SuperAdmin)
export const getUserById = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id).select('-passwordHash');
  if (!customer) {
    res.status(404);
    throw new Error('Customer account not found.');
  }
  res.json(customer);
});

// @desc    Update customer account details
// @route   PUT /api/v1/users/:id
// @access  Private (Admin or SuperAdmin)
export const updateUser = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id);
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found.');
  }

  customer.name = req.body.name || customer.name;
  customer.email = req.body.email || customer.email;
  customer.phone = req.body.phone !== undefined ? req.body.phone : customer.phone;
  customer.isEmailVerified = req.body.isEmailVerified !== undefined ? Boolean(req.body.isEmailVerified) : customer.isEmailVerified;

  const updated = await customer.save();
  res.json({
    _id: updated._id,
    name: updated.name,
    email: updated.email,
    phone: updated.phone,
    role: updated.role,
    isEmailVerified: updated.isEmailVerified,
  });
});

// @desc    Delete customer account
// @route   DELETE /api/v1/users/:id
// @access  Private (Admin or SuperAdmin)
export const deleteUser = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id);
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found.');
  }

  await User.deleteOne({ _id: customer._id });
  res.json({ success: true, message: 'Customer account deleted successfully.' });
});

// @desc    Promote customer to admin
// @route   PUT /api/v1/users/promote-admin/:id
// @access  Private (SuperAdmin)
export const promoteToAdmin = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id);
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found.');
  }

  if (!customer.passwordHash) {
    res.status(400);
    throw new Error('Cannot promote a Google-only account without a password.');
  }

  const existingAdmin = await AdminUser.findOne({ email: customer.email });
  if (existingAdmin) {
    res.status(400);
    throw new Error('An admin account with this email already exists.');
  }

  // Insert directly to preserve existing bcrypt hash without double-hashing
  const now = new Date();
  const result = await AdminUser.collection.insertOne({
    name: customer.name,
    email: customer.email,
    passwordHash: customer.passwordHash,
    role: 'admin',
    permissions: [],
    isActive: true,
    wishlist: customer.wishlist || [],
    createdAt: now,
    updatedAt: now,
  });

  res.status(201).json({
    message: 'Customer promoted to Admin successfully.',
    adminId: result.insertedId,
  });
});
