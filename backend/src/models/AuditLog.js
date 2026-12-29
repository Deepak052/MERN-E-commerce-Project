import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    adminUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      required: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    targetType: {
      type: String, // e.g. 'AdminUser', 'Product', 'Coupon', 'Order'
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.Mixed, // ID of the target object
      required: true,
    },
    meta: {
      type: mongoose.Schema.Types.Mixed, // Flexible metadata object
      default: {},
    },
  },
  { timestamps: true }
);

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;
