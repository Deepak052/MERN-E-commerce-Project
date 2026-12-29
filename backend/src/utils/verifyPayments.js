import dotenv from 'dotenv';
import mongoose from 'mongoose';
import crypto from 'crypto';
import Tenant from '../models/Tenant.js';
import defaultPaymentGateway from '../services/payment/index.js';
import { encrypt } from './encryption.js';

dotenv.config();

const runTest = async () => {
  console.log('🔄 Connecting to local MongoDB for payment signature verification tests...');
  await mongoose.connect('mongodb://127.0.0.1:27017/shopsphere_test');

  try {
    // 1. Setup a dummy merchant tenant with mock encrypted credentials
    const testSubdomain = 'payment-test-shop';
    console.log('🧹 Cleaning previous payment tests...');
    await Tenant.deleteOne({ subdomain: testSubdomain });

    const keyId = 'rzp_test_mock_123';
    const keySecret = 'my_super_secret_razorpay_key';
    const encryptedSecret = encrypt(keySecret);

    const tenant = await Tenant.create({
      name: 'Payment Test Store',
      subdomain: testSubdomain,
      paymentSettings: {
        razorpay: {
          enabled: true,
          keyId,
          keySecret: encryptedSecret,
          connected: true,
        },
      },
    });

    console.log(`🌱 Created mock Tenant ID: ${tenant._id}`);

    // 2. Mock payment signatures
    const mockOrderId = 'order_DA98fA01c23';
    const mockPaymentId = 'pay_FA102c98421';
    
    // Generate valid signature using crypto (imitating Razorpay checkout callback)
    const body = `${mockOrderId}|${mockPaymentId}`;
    const validSignature = crypto
      .createHmac('sha256', keySecret)
      .update(body)
      .digest('hex');

    console.log('🧪 Verifying valid signature round-trip...');
    const isSignatureValid = await defaultPaymentGateway.verifySignature({
      paymentId: mockPaymentId,
      orderId: mockOrderId,
      signature: validSignature,
      tenant,
    });

    if (!isSignatureValid) {
      throw new Error('❌ Payment signature verification failed on correct values.');
    }
    console.log('✅ Signature verified successfully.');

    // 3. Verify tampered check
    console.log('🧪 Verifying response to tampered parameters...');
    const tamperedSignature = validSignature.substring(0, validSignature.length - 4) + 'abcd';
    const isTamperedInvalid = await defaultPaymentGateway.verifySignature({
      paymentId: mockPaymentId,
      orderId: mockOrderId,
      signature: tamperedSignature,
      tenant,
    });

    if (isTamperedInvalid) {
      throw new Error('❌ Security Flaw: Payment verification approved a tampered signature.');
    }
    console.log('✅ Tampered signature correctly blocked.');

    // 4. Cleanup
    await Tenant.deleteOne({ _id: tenant._id });
    console.log('🧹 Cleanup complete.');
    console.log('🎉 ALL PAYMENT GATEWAY INTEGRATION TESTS PASSED SUCCESSFULLY!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Payment verification test failed:', error.message);
    process.exit(1);
  }
};

runTest();
