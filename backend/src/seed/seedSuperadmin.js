import AdminUser from '../models/AdminUser.js';
import Permission from '../models/Permission.js';
import Role from '../models/Role.js';

/**
 * Idempotently seed standard permissions, roles, and the platform superadmin account
 */
export const seedSuperadmin = async () => {
  try {
    // 1. Define standard permissions to seed
    const defaultPermissions = [
      { name: 'View Products', resource: 'products', action: 'view', description: 'Can view products list and details' },
      { name: 'Create Products', resource: 'products', action: 'create', description: 'Can create new products' },
      { name: 'Update Products', resource: 'products', action: 'update', description: 'Can edit product details' },
      { name: 'Delete Products', resource: 'products', action: 'delete', description: 'Can delete products' },

      { name: 'View Categories', resource: 'categories', action: 'view', description: 'Can view categories' },
      { name: 'Create Categories', resource: 'categories', action: 'create', description: 'Can create categories' },
      { name: 'Update Categories', resource: 'categories', action: 'update', description: 'Can edit categories' },
      { name: 'Delete Categories', resource: 'categories', action: 'delete', description: 'Can delete categories' },

      { name: 'View Brands', resource: 'brands', action: 'view', description: 'Can view brands' },
      { name: 'Create Brands', resource: 'brands', action: 'create', description: 'Can create brands' },
      { name: 'Update Brands', resource: 'brands', action: 'update', description: 'Can edit brands' },
      { name: 'Delete Brands', resource: 'brands', action: 'delete', description: 'Can delete brands' },

      { name: 'View Attributes', resource: 'attributes', action: 'view', description: 'Can view custom attributes' },
      { name: 'Create Attributes', resource: 'attributes', action: 'create', description: 'Can create custom attributes' },
      { name: 'Update Attributes', resource: 'attributes', action: 'update', description: 'Can edit custom attributes' },
      { name: 'Delete Attributes', resource: 'attributes', action: 'delete', description: 'Can delete custom attributes' },

      { name: 'View Orders', resource: 'orders', action: 'view', description: 'Can view customer orders' },
      { name: 'Update Orders', resource: 'orders', action: 'update', description: 'Can process and ship orders' },
      { name: 'Refund Orders', resource: 'orders', action: 'refund', description: 'Can trigger order refunds' },
      { name: 'Cancel Orders', resource: 'orders', action: 'cancel', description: 'Can cancel orders' },

      { name: 'View Coupons', resource: 'coupons', action: 'view', description: 'Can view discount coupons' },
      { name: 'Create Coupons', resource: 'coupons', action: 'create', description: 'Can create discount coupons' },
      { name: 'Update Coupons', resource: 'coupons', action: 'update', description: 'Can edit discount coupons' },
      { name: 'Delete Coupons', resource: 'coupons', action: 'delete', description: 'Can delete discount coupons' },

      { name: 'View Staff', resource: 'staff', action: 'view', description: 'Can view administrative staff' },
      { name: 'Create Staff', resource: 'staff', action: 'create', description: 'Can create staff members' },
      { name: 'Update Staff', resource: 'staff', action: 'update', description: 'Can edit staff details' },
      { name: 'Delete Staff', resource: 'staff', action: 'delete', description: 'Can delete staff accounts' },

      { name: 'View Settings', resource: 'settings', action: 'view', description: 'Can view store settings' },
      { name: 'Update Settings', resource: 'settings', action: 'update', description: 'Can edit store settings' },
    ];

    const permissionIds = [];

    for (const p of defaultPermissions) {
      let existingPerm = await Permission.findOne({ resource: p.resource, action: p.action });
      if (!existingPerm) {
        existingPerm = await Permission.create(p);
      }
      permissionIds.push(existingPerm._id);
    }

    console.log('✅ Permissions check & seed completed.');

    // 2. Define standard roles to seed
    // Superadmin role (has all permissions)
    let superadminRole = await Role.findOne({ name: 'superadmin' });
    if (!superadminRole) {
      superadminRole = await Role.create({
        name: 'superadmin',
        description: 'Super administrator with full access to the entire platform.',
        permissions: permissionIds,
        isSystem: true,
      });
    } else {
      superadminRole.permissions = permissionIds;
      await superadminRole.save();
    }

    // Admin role (has all catalog/order/staff/coupon permissions, but no system settings/backup)
    const nonSettingsPerms = await Permission.find({
      _id: { $in: permissionIds },
      resource: { $ne: 'settings' },
    }).select('_id');
    const adminPermissions = nonSettingsPerms.map((p) => p._id);
    let adminRole = await Role.findOne({ name: 'admin' });
    if (!adminRole) {
      adminRole = await Role.create({
        name: 'admin',
        description: 'Store administrator with catalog, staff, and order permissions.',
        permissions: adminPermissions,
        isSystem: true,
      });
    } else {
      adminRole.permissions = adminPermissions;
      await adminRole.save();
    }

    // Employee role (zero permissions by default)
    let employeeRole = await Role.findOne({ name: 'employee' });
    if (!employeeRole) {
      employeeRole = await Role.create({
        name: 'employee',
        description: 'Staff member with role-based fine-grained permissions.',
        permissions: [],
        isSystem: true,
      });
    }

    console.log('✅ Roles check & seed completed.');

    // 3. Seed Root Superadmin Account
    const email = process.env.SUPERADMIN_EMAIL || 'system@shopsphere.com';
    const password = process.env.SUPERADMIN_PASSWORD || 'sysadmin123';

    const superadminExists = await AdminUser.findOne({ role: 'superadmin' });
    if (superadminExists) {
      if (!superadminExists.roleRef) {
        superadminExists.roleRef = superadminRole._id;
        await superadminExists.save();
      }
      console.log('💡 Seed Check: Superadmin account already exists.');
      return;
    }

    await AdminUser.create({
      name: 'Root SuperAdmin',
      email,
      passwordHash: password,
      role: 'superadmin',
      roleRef: superadminRole._id,
      permissions: defaultPermissions.map(p => `${p.resource}:${p.action}`),
      isActive: true,
    });

    console.log(`🚀 [SEED] Created default SuperAdmin account: ${email}`);
  } catch (error) {
    console.error(`❌ [SEED] Seeding process failed: ${error.message}`);
  }
};
