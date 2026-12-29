import asyncHandler from 'express-async-handler';
import AdminUser from '../models/AdminUser.js';
import { logAdminAction } from '../utils/auditLogger.js';

// @desc    Create an Admin account
// @route   POST /api/v1/admin-users/admins
// @access  Private (SuperAdmin only)
export const createAdmin = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email, and password are required.');
  }

  // Check duplicate
  const exists = await AdminUser.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('An account with this email already exists.');
  }

  // Hardcode the role on the server side to 'admin' (prevent body injection)
  const newAdmin = await AdminUser.create({
    name,
    email,
    passwordHash: password,
    role: 'admin',
    permissions: [],
    isActive: true,
  });

  // Log to Audit trail
  await logAdminAction(
    req.user._id,
    'ADMIN_CREATED',
    'AdminUser',
    newAdmin._id,
    { email: newAdmin.email }
  );

  res.status(201).json({
    _id: newAdmin._id,
    name: newAdmin.name,
    email: newAdmin.email,
    role: newAdmin.role,
    isActive: newAdmin.isActive,
  });
});

// @desc    Create an Employee account
// @route   POST /api/v1/admin-users/employees
// @access  Private (SuperAdmin or Admin)
export const createEmployee = asyncHandler(async (req, res) => {
  const { name, email, password, permissions } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email, and password are required.');
  }

  // Check duplicate
  const exists = await AdminUser.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('An account with this email already exists.');
  }

  // Hardcode the role to 'employee' (chain-locked, do not trust client payload)
  const newEmployee = await AdminUser.create({
    name,
    email,
    passwordHash: password,
    role: 'employee',
    permissions: Array.isArray(permissions) ? permissions : [],
    isActive: true,
  });

  // Log to Audit trail
  await logAdminAction(
    req.user._id,
    'EMPLOYEE_CREATED',
    'AdminUser',
    newEmployee._id,
    { email: newEmployee.email, permissions: newEmployee.permissions }
  );

  res.status(201).json({
    _id: newEmployee._id,
    name: newEmployee.name,
    email: newEmployee.email,
    role: newEmployee.role,
    permissions: newEmployee.permissions,
    isActive: newEmployee.isActive,
  });
});

// @desc    Toggle Admin / Employee account activation state (Deactivate/Activate)
export const toggleActiveState = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Anti-self-escalation: Cannot toggle own status
  if (req.user._id.toString() === id.toString()) {
    res.status(400);
    throw new Error('Deactivation Check: You cannot deactivate your own administrative account.');
  }

  const target = await AdminUser.findById(id);
  if (!target || (req.user.role === 'admin' && target.role === 'superadmin')) {
    res.status(404);
    throw new Error('Admin/Employee account not found.');
  }

  // Enforce Chain of Custody:
  // - Admin actor can ONLY deactivate employee targets
  if (req.user.role === 'admin' && target.role !== 'employee') {
    res.status(403);
    throw new Error('Hierarchy Violation: Admins can only toggle activation states for employee targets.');
  }

  // - Superadmin actor can toggle admin or employee targets, but NOT other superadmins
  if (req.user.role === 'superadmin' && target.role === 'superadmin') {
    res.status(403);
    throw new Error('Hierarchy Violation: You cannot modify other superadmin accounts.');
  }

  target.isActive = !target.isActive;
  await target.save();

  const statusLabel = target.isActive ? 'ACTIVATED' : 'DEACTIVATED';
  
  // Log to Audit trail
  await logAdminAction(
    req.user._id,
    `STAFF_${statusLabel}`,
    'AdminUser',
    target._id,
    { role: target.role, email: target.email }
  );

  res.json({
    message: `Account has been successfully ${statusLabel.toLowerCase()}.`,
    user: {
      _id: target._id,
      email: target.email,
      role: target.role,
      isActive: target.isActive,
    },
  });
});

// @desc    Modify Employee permissions list
// @route   PUT /api/v1/admin-users/:id/permissions
// @access  Private (SuperAdmin or Admin)
export const updateEmployeePermissions = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { permissions } = req.body;

  if (!Array.isArray(permissions)) {
    res.status(400);
    throw new Error('Permissions must be provided as an array.');
  }

  // Anti-self-escalation: Cannot edit own permissions
  if (req.user._id.toString() === id.toString()) {
    res.status(400);
    throw new Error('Self-escalation Check: You cannot modify your own administrative permissions.');
  }

  const target = await AdminUser.findById(id);
  if (!target || (req.user.role === 'admin' && target.role === 'superadmin')) {
    res.status(404);
    throw new Error('Staff account not found.');
  }

  // Chain of Custody Check: Permissions array is relevant ONLY for employee role
  if (target.role !== 'employee') {
    res.status(400);
    throw new Error('Hierarchy Violation: Permissions can only be managed for employee accounts. Admin and Superadmin have implicit full permissions.');
  }

  // Admin actor cannot modify permissions of a superadmin or other admins (handled above by role constraint, but explicitly guarded here)
  if (req.user.role === 'admin' && target.role !== 'employee') {
    res.status(403);
    throw new Error('Hierarchy Violation: Admins can only modify employee permissions.');
  }

  target.permissions = permissions;
  await target.save();

  // Log to Audit trail
  await logAdminAction(
    req.user._id,
    'EMPLOYEE_PERMISSIONS_REVAMPED',
    'AdminUser',
    target._id,
    { email: target.email, permissions }
  );

  res.json({
    message: 'Employee permissions updated successfully.',
    user: {
      _id: target._id,
      email: target.email,
      role: target.role,
      permissions: target.permissions,
    },
  });
});

// @desc    List all administrative accounts
// @route   GET /api/v1/admin-users
// @access  Private (SuperAdmin or Admin)
export const listAdminUsers = asyncHandler(async (req, res) => {
  let query = {};
  if (req.user.role === 'admin') {
    query.role = { $ne: 'superadmin' };
  }
  const users = await AdminUser.find(query).select('-passwordHash').sort({ createdAt: -1 });
  res.json(users);
});
