import express from 'express';
import {
  createAdmin,
  createEmployee,
  toggleActiveState,
  updateEmployeePermissions,
  listAdminUsers,
} from '../controllers/adminUserController.js';
import { protect, superAdminMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// List all admin users
router.get('/', protect, adminMiddleware, listAdminUsers);

// Create admin accounts (SuperAdmin only)
router.post('/admins', protect, superAdminMiddleware, createAdmin);

// Create employee accounts (Admin or SuperAdmin)
router.post('/employees', protect, adminMiddleware, createEmployee);

// Toggle active/deactive status for accounts
router.put('/:id/toggle-active', protect, adminMiddleware, toggleActiveState);

// Update permissions list for employee accounts
router.put('/:id/permissions', protect, adminMiddleware, updateEmployeePermissions);

export default router;
