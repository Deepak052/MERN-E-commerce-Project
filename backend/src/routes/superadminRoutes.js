import express from 'express';
import { getAuditLogs } from '../controllers/superadminController.js';
import { protect, superAdminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// System Audit Logs
router.get('/audit-logs', protect, superAdminMiddleware, getAuditLogs);

export default router;
