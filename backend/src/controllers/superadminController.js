import asyncHandler from 'express-async-handler';
import AuditLog from '../models/AuditLog.js';

// @desc    Get platform audit logs
// @route   GET /api/v1/superadmin/audit-logs
// @access  Private (SuperAdmin)
export const getAuditLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find({})
    .populate('adminUser', 'name email')
    .sort({ createdAt: -1 })
    .limit(100);

  res.json(logs);
});
