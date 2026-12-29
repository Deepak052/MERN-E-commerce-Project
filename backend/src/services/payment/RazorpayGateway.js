import axios from 'axios';
import crypto from 'crypto';
import StoreSettings from '../../models/StoreSettings.js';
import { decrypt } from '../../utils/encryption.js';
import { PaymentGateway } from './PaymentGateway.js';

export class RazorpayGateway extends PaymentGateway {
  /**
   * Resolve Razorpay key credentials from StoreSettings, fallback to .env variables
   */
  async getCredentials() {
    const settings = await StoreSettings.findOne();
    
    let keyId = settings?.razorpayKeyId;
    let keySecretEncrypted = settings?.razorpayKeySecretEncrypted;
    let keySecret = '';

    if (keyId && keySecretEncrypted) {
      keySecret = decrypt(keySecretEncrypted);
    } else {
      // Fallback to environmental configurations
      keyId = process.env.RAZORPAY_KEY_ID;
      keySecret = process.env.RAZORPAY_KEY_SECRET;
    }

    if (!keyId || !keySecret) {
      console.error('[RazorpayGateway] Missing Razorpay credentials. Configure them in Partner Console -> Settings or backend/.env (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET).');
      const err = new Error('Online payment is temporarily unavailable. Please choose Cash on Delivery or try again later.');
      err.statusCode = 503;
      throw err;
    }

    return { keyId, keySecret };
  }

  /**
   * Helper to format HTTP Basic Authentication headers
   */
  async getHeaders() {
    const { keyId, keySecret } = await this.getCredentials();
    const authString = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    return {
      Authorization: `Basic ${authString}`,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Create an checkout order transaction on Razorpay APIs
   */
  async createOrder({ amount, currency = 'INR', receipt }) {
    const headers = await this.getHeaders();

    try {
      const { data } = await axios.post(
        'https://api.razorpay.com/v1/orders',
        {
          amount, // in paisa
          currency,
          receipt,
        },
        { headers }
      );

      return {
        id: data.id,
        amount: data.amount,
        currency: data.currency,
        receipt: data.receipt,
      };
    } catch (error) {
      const errorMsg = error.response?.data?.error?.description || error.message;
      console.error('❌ Razorpay order creation failed:', errorMsg);
      const err = new Error('Unable to initiate online payment right now. Please try again or choose Cash on Delivery.');
      err.statusCode = 502;
      throw err;
    }
  }

  /**
   * Validate payment signature callback locally using Timing-Safe HMAC matching
   */
  async verifySignature({ paymentId, orderId, signature }) {
    const { keySecret } = await this.getCredentials();
    const body = `${orderId}|${paymentId}`;

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(body)
      .digest('hex');

    try {
      return crypto.timingSafeEqual(
        Buffer.from(expectedSignature),
        Buffer.from(signature)
      );
    } catch (err) {
      return false;
    }
  }

  /**
   * Trigger payment refund on Razorpay APIs
   */
  async refund({ paymentId, amount }) {
    const headers = await this.getHeaders();

    try {
      const { data } = await axios.post(
        `https://api.razorpay.com/v1/payments/${paymentId}/refund`,
        { amount },
        { headers }
      );

      return {
        refundId: data.id,
        paymentId: data.payment_id,
        amount: data.amount,
        status: data.status,
      };
    } catch (error) {
      const errorMsg = error.response?.data?.error?.description || error.message;
      console.error('❌ Razorpay refund request failed:', errorMsg);
      const err = new Error('Unable to process refund right now. Please try again later.');
      err.statusCode = 502;
      throw err;
    }
  }
}

const defaultPaymentGateway = new RazorpayGateway();
export default defaultPaymentGateway;
