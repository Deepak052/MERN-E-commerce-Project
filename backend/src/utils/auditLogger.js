import AuditLog from '../models/AuditLog.js';
import { auditLogger } from './logger.js';

/**
 * Log a sensitive administrative action into the flat AuditLog collection and Winston files
 * @param {string} actorId - AdminUser ObjectId triggering the action
 * @param {string} action - Action description label
 * @param {string} targetType - Target schema type (e.g. 'AdminUser', 'Order', 'Product')
 * @param {string} targetId - Object ID of the target resource
 * @param {Object} [meta] - Optional metadata payload parameters
 */
export const logAdminAction = async (actorId, action, targetType, targetId, meta = {}) => {
  try {
    await AuditLog.create({
      adminUser: actorId,
      action,
      targetType,
      targetId,
      meta,
    });
    
    // Log to Winston audit system
    auditLogger.info(`Action: ${action} | Actor: ${actorId} | Target: ${targetType} (${targetId})`, {
      actorId,
      action,
      targetType,
      targetId,
      meta,
    });
  } catch (error) {
    console.error('❌ Audit logging failed:', error.message);
  }
};
