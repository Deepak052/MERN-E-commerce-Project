import bcrypt from 'bcryptjs';
import OtpRequest from '../models/OtpRequest.js';
import StoreSettings from '../models/StoreSettings.js';
import emailProvider from './email/index.js';
import smsProvider from './sms/index.js';

export class OtpService {
  /**
   * Check 15-minute rate limit and generate a 6-digit OTP
   * @param {string} identifier - Email or phone number
   * @param {string} purpose - 'signup' | 'reset-password' | 'login'
   * @returns {Promise<string>} Plain OTP code
   */
  static async generateOtp(identifier, purpose) {
    const cleanIdentifier = identifier.trim().toLowerCase();
    const now = new Date();
    const fifteenMinsAgo = new Date(now.getTime() - 15 * 60 * 1000);

    // 1. Enforce rate limit (max 5 requests per 15 minutes)
    const recentRequestsCount = await OtpRequest.countDocuments({
      identifier: cleanIdentifier,
      createdAt: { $gte: fifteenMinsAgo },
    });

    if (recentRequestsCount >= 5) {
      const err = new Error('RATE_LIMIT_EXCEEDED: Maximum of 5 OTP requests allowed per 15 minutes. Please try again later.');
      err.statusCode = 429;
      throw err;
    }

    // 2. Generate random 6-digit code
    const digits = '0123456789';
    let plainOtp = '';
    for (let i = 0; i < 6; i++) {
      plainOtp += digits[Math.floor(Math.random() * 10)];
    }

    // 3. Hash OTP code for database storage
    const salt = await bcrypt.genSalt(10);
    const otpHash = await bcrypt.hash(plainOtp, salt);

    // 4. Save the OtpRequest document
    await OtpRequest.create({
      identifier: cleanIdentifier,
      otpHash,
      purpose,
      expiresAt: new Date(now.getTime() + 10 * 60 * 1000), // 10 minutes expiry
      attempts: 0,
      consumed: false,
    });

    try {
      const fs = await import('fs');
      fs.writeFileSync('./otp_dev_codes.log', JSON.stringify({ identifier: cleanIdentifier, otp: plainOtp, purpose, timestamp: now }));
    } catch (e) {
      console.error('Failed to write developer verification log', e);
    }

    return plainOtp;
  }

  /**
   * Dispatch OTP using Nodemailer (email) or Dummy SMS (phone)
   */
  static async sendOtp(identifier, purpose) {
    const cleanIdentifier = identifier.trim().toLowerCase();
    const isEmail = /^\S+@\S+\.\S+$/.test(cleanIdentifier);
    const plainOtp = await this.generateOtp(cleanIdentifier, purpose);

    if (isEmail) {
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #4F46E5; text-align: center;">ShopSphere Verification</h2>
          <p>Please use the following verification code to secure your session. This code is valid for 10 minutes:</p>
          <div style="font-size: 32px; font-weight: bold; text-align: center; letter-spacing: 4px; padding: 15px; margin: 20px 0; background-color: #f3f4f6; color: #1f2937; border-radius: 6px;">
            ${plainOtp}
          </div>
          <p style="color: #6b7280; font-size: 12px; text-align: center;">If you did not request this code, please ignore this message.</p>
        </div>
      `;

      await emailProvider.sendMail({
        to: cleanIdentifier,
        subject: `${plainOtp} is your ShopSphere verification code`,
        html: htmlBody,
        text: `Your ShopSphere verification code is ${plainOtp}. It expires in 10 minutes.`,
      });
    } else {
      // Identifier is a phone number
      const settings = await StoreSettings.findOne();
      if (!settings || !settings.smsEnabled) {
        const err = new Error('SMS_DISABLED: SMS OTP is not enabled for this store. Please use email verification.');
        err.statusCode = 400;
        throw err;
      }

      const smsMessage = `Your ShopSphere verification code is ${plainOtp}. Valid for 10 minutes.`;
      await smsProvider.sendSms({
        to: cleanIdentifier,
        message: smsMessage,
      });
    }

    return true;
  }

  /**
   * Verify plain OTP code against the hashed database log
   */
  static async verifyOtp(identifier, plainOtp, purpose) {
    const cleanIdentifier = identifier.trim().toLowerCase();
    const now = new Date();

    const otpRequest = await OtpRequest.findOne({
      identifier: cleanIdentifier,
      purpose,
      consumed: false,
      expiresAt: { $gt: now },
    }).sort({ createdAt: -1 });

    if (!otpRequest) {
      const err = new Error('INVALID_OTP: No active or valid verification code found.');
      err.statusCode = 400;
      throw err;
    }

    const matches = await bcrypt.compare(plainOtp, otpRequest.otpHash);
    if (!matches) {
      // Increment attempt counter and consume if >= 3 to prevent brute force
      otpRequest.attempts += 1;
      if (otpRequest.attempts >= 3) {
        otpRequest.consumed = true;
      }
      await otpRequest.save();
      const err = new Error('INVALID_OTP: The verification code is incorrect.');
      err.statusCode = 400;
      throw err;
    }

    // Mark consumed to avoid reuse
    otpRequest.consumed = true;
    await otpRequest.save();

    return true;
  }
}
