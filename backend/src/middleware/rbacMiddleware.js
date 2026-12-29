import asyncHandler from 'express-async-handler';

/**
 * Middleware to assert if the current logged-in user possesses the required permission tags
 */
export const checkPermissions = (...requiredPermissions) => {
  return asyncHandler(async (req, res, next) => {
    const user = req.user;

    if (!user) {
      res.status(401);
      throw new Error('Not authorized, user profile missing.');
    }

    // 1. SuperAdmins have platform-wide bypass access
    if (user.role === 'superadmin') {
      return next();
    }

    // 2. Partner Admins have full access within their active tenant scope
    if (user.role === 'partner_admin') {
      return next();
    }

    // 3. Employee authorization check
    if (user.role === 'employee') {
      const employeeProfile = user.profile;
      if (!employeeProfile || !employeeProfile.role) {
        res.status(403);
        throw new Error('Access denied. No active permissions role assigned to employee.');
      }

      // Check matching permissions
      const rolePermissions = employeeProfile.role.permissions || [];
      const userPermissionNames = rolePermissions.map((p) => p.name || p.toString());

      const hasAccess = requiredPermissions.every((perm) => userPermissionNames.includes(perm));

      if (hasAccess) {
        return next();
      }
    }

    res.status(403);
    throw new Error('Access denied. Insufficient permissions to execute this action.');
  });
};

/**
 * Middleware to assert if the current logged-in user matches any of the authorized roles
 */
export const requireRole = (...allowedRoles) => {
  return asyncHandler(async (req, res, next) => {
    const user = req.user;

    if (!user) {
      res.status(401);
      throw new Error('Not authorized, user credentials missing.');
    }

    // SuperAdmins have platform-wide access bypass
    if (user.role === 'superadmin') {
      return next();
    }

    if (allowedRoles.includes(user.role)) {
      return next();
    }

    res.status(403);
    throw new Error(`Access denied. Authorized roles: [${allowedRoles.join(', ')}]. Current role: "${user.role}"`);
  });
};

/**
 * Middleware to assert if the current logged-in user matches a specific permission key
 */
export const requirePermission = (permissionKey) => {
  return asyncHandler(async (req, res, next) => {
    const user = req.user;

    if (!user) {
      res.status(401);
      throw new Error('Not authorized, user credentials missing.');
    }

    // SuperAdmins have platform-wide access bypass
    if (user.role === 'superadmin') {
      return next();
    }

    // Partner Admins have full access within their active tenant scope
    if (user.role === 'partner_admin') {
      return next();
    }

    // Employee permission matching check
    if (user.role === 'employee') {
      const employeeProfile = user.profile;
      if (!employeeProfile || !employeeProfile.role) {
        res.status(403);
        throw new Error('Access denied. No active permissions role assigned to employee.');
      }

      const rolePermissions = employeeProfile.role.permissions || [];
      const userPermissionNames = rolePermissions.map((p) => p.name || p.toString());

      if (userPermissionNames.includes(permissionKey)) {
        return next();
      }
    }

    res.status(403);
    throw new Error(`Access denied. Insufficient permissions: "${permissionKey}" required.`);
  });
};
