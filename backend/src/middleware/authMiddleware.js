import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import AdminUser from '../models/AdminUser.js';

/**
 * Standard request protection middleware (JWT verification)
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (decoded.type === 'admin') {
        const admin = await AdminUser.findById(decoded.id).select('-passwordHash');
        if (!admin || !admin.isActive) {
          res.status(401);
          throw new Error('Not authorized, admin account is inactive or not found.');
        }
        req.user = admin;
        req.userType = 'admin';
      } else {
        const customer = await User.findById(decoded.id).select('-passwordHash');
        if (!customer) {
          res.status(401);
          throw new Error('Not authorized, customer account not found.');
        }
        req.user = customer;
        req.userType = 'customer';
      }

      next();
    } catch (error) {
      res.status(401);
      throw new Error(error.message || 'Not authorized, token validation failed.');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, authentication token is missing.');
  }
});

/**
 * Coarse-grained role tier gate
 * @param {...string} roles - List of allowed roles (e.g. 'superadmin', 'admin', 'employee')
 */
export const requireAdminRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || req.userType !== 'admin' || !roles.includes(req.user.role)) {
      res.status(403);
      throw new Error(`Forbidden: Access restricted to authorized administrative tiers.`);
    }
    next();
  };
};

/**
 * Double-layered permission guard
 * Checked dynamically for resource and action. Bypasses for superadmin.
 * @param {string} resource - e.g. 'products', 'orders', 'settings'
 * @param {string} action - e.g. 'view', 'create', 'update', 'delete'
 */
export const requirePermission = (resource, action) => {
  return (req, res, next) => {
    if (!req.user || req.userType !== 'admin') {
      res.status(403);
      throw new Error('Forbidden: Access restricted to authorized administrative tiers.');
    }

    // Bypass checks immediately for SuperAdmin
    if (req.user.role === 'superadmin') {
      return next();
    }

    // Admin has access to everything EXCEPT settings configuration
    if (req.user.role === 'admin') {
      if (resource === 'settings') {
        res.status(403);
        throw new Error('Forbidden: Admins cannot access or modify system settings.');
      }
      return next();
    }

    // Evaluate staff permissions
    if (req.user.role === 'employee') {
      const permissionKey = `${resource}:${action}`;
      if (req.user.permissions && req.user.permissions.includes(permissionKey)) {
        return next();
      }
      res.status(403);
      throw new Error(`Forbidden: Missing required staff permission "${permissionKey}".`);
    }

    res.status(403);
    throw new Error('Forbidden: Unauthorized resource access.');
  };
};

// Aliases for compatibility
export const superAdminMiddleware = requireAdminRole('superadmin');
export const adminMiddleware = requireAdminRole('superadmin', 'admin');
export const vendorMiddleware = requireAdminRole('superadmin', 'admin', 'employee');
