import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Tenant from '../models/Tenant.js';
import Coupon from '../models/Coupon.js';
import CouponUsage from '../models/CouponUsage.js';

dotenv.config();

const runTest = async () => {
  console.log('🔄 Connecting to local MongoDB for coupon concurrency validation...');
  await mongoose.connect('mongodb://127.0.0.1:27017/shopsphere_test');

  try {
    const testSubdomain = 'coupon-test-shop';
    console.log('🧹 Cleaning previous coupon tests...');
    
    // Bypass context checks to perform database cleanup
    const oldTenant = await Tenant.findOne({ subdomain: testSubdomain });
    if (oldTenant) {
      await Coupon.deleteMany({ tenantId: oldTenant._id }).setOptions({ bypassTenantFilter: true });
      await CouponUsage.deleteMany({ tenantId: oldTenant._id }).setOptions({ bypassTenantFilter: true });
      await Tenant.deleteOne({ _id: oldTenant._id });
    }

    // 1. Create test tenant store
    const tenant = await Tenant.create({
      name: 'Coupon Test Store',
      subdomain: testSubdomain,
    });
    const tenantId = tenant._id;

    // 2. Create coupon with a strict global redemption limit of 3
    const couponCode = 'RACE_TEST_CODE';
    const coupon = await Coupon.create({
      tenantId,
      code: couponCode,
      type: 'percentage',
      value: 10,
      minOrderValue: 0,
      usageLimitTotal: 3, // Only 3 redemptions permitted globally
      usageCount: 0,
      isActive: true,
    });

    console.log(`🌱 Created mock Tenant ID: ${tenantId}`);
    console.log(`🌱 Created Coupon: ${couponCode} (Limit: 3)`);

    // 3. Simulate high concurrent checkouts (e.g. 8 simultaneous checkout operations)
    console.log('🧪 Triggering 8 concurrent checkouts to redeem coupon code...');

    const concurrentAttempts = Array.from({ length: 8 }).map(async (_, idx) => {
      try {
        // Atomic thread-safe increment check
        const result = await Coupon.findOneAndUpdate(
          {
            _id: coupon._id,
            isActive: true,
            $expr: { $lt: ['$usageCount', '$usageLimitTotal'] },
          },
          { $inc: { usageCount: 1 } },
          { new: true, session: null } // No transactions required, document-level lock handles it
        ).setOptions({ bypassTenantFilter: true });

        if (result) {
          return { attempt: idx, success: true, countAfter: result.usageCount };
        } else {
          return { attempt: idx, success: false, reason: 'LIMIT_EXCEEDED' };
        }
      } catch (err) {
        return { attempt: idx, success: false, reason: err.message };
      }
    });

    const results = await Promise.all(concurrentAttempts);
    const successfulAttempts = results.filter((r) => r.success);
    const failedAttempts = results.filter((r) => !r.success);

    console.log('📋 Concurrency Test Results:');
    results.forEach((r) => {
      if (r.success) {
        console.log(`  - Attempt #${r.attempt} SUCCESS. New Usage Counter: ${r.countAfter}`);
      } else {
        console.log(`  - Attempt #${r.attempt} BLOCKED: ${r.reason}`);
      }
    });

    console.log(`📊 Successful Redemptions: ${successfulAttempts.length}`);
    console.log(`📊 Blocked/Failed Redemptions: ${failedAttempts.length}`);

    // Assertions: exactly 3 redemptions must have succeeded, and 5 must have failed.
    if (successfulAttempts.length !== 3) {
      throw new Error(`❌ Concurrency Check Failed: Expected exactly 3 successful redemptions but got ${successfulAttempts.length}.`);
    }

    console.log('✅ Concurrency check passed. Atomic count limits enforced correctly.');

    // 4. Cleanup
    await Coupon.deleteMany({ tenantId }).setOptions({ bypassTenantFilter: true });
    await Tenant.deleteOne({ _id: tenantId });
    console.log('🧹 Cleanup complete.');
    console.log('🎉 ALL COUPON CONCURRENCY TESTS PASSED SUCCESSFULLY!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Coupon concurrency test failed:', error.message);
    process.exit(1);
  }
};

runTest();
