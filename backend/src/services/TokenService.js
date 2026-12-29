import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AdminUser from '../models/AdminUser.js';
import UserSession from '../models/UserSession.js';

export class TokenService {
  /**
   * Generates a short-lived access JWT token distinguishing customer vs admin context
   * @param {string} userId
   * @param {string} userType - 'customer' | 'admin'
   * @param {string} role - 'customer' | 'superadmin' | 'admin' | 'employee'
   * @returns {string} The signed JWT access token
   */
  static generateAccessToken(userId, userType, role) {
    const payload = { id: userId, type: userType, role };
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '15m',
    });
  }

  /**
   * Generates a long-lived refresh token and registers a session log in database
   */
  static async createSession(userId, userType, ipAddress = '', userAgent = '') {
    const payload = { id: userId, type: 'refresh', userType };
    const refreshToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const session = await UserSession.create({
      userId,
      userType,
      refreshToken,
      ipAddress,
      userAgent,
      expiresAt,
    });

    return session.refreshToken;
  }

  /**
   * Re-evaluates refresh token session and generates a new access token
   */
  static async refreshAccessToken(token) {
    // 1. Verify token signature
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type.');
    }

    // 2. Fetch session from database
    const session = await UserSession.findOne({ refreshToken: token, isActive: true });
    if (!session || session.expiresAt < new Date()) {
      if (session) {
        session.isActive = false;
        await session.save();
      }
      throw new Error('Session has expired or is inactive.');
    }

    // 3. Verify user account status
    let user;
    if (session.userType === 'admin') {
      user = await AdminUser.findById(session.userId).lean();
      if (!user || !user.isActive) {
        throw new Error('Admin user is suspended or not found.');
      }
    } else {
      user = await User.findById(session.userId).lean();
      if (!user) {
        throw new Error('Customer account not found.');
      }
    }

    // 4. Generate fresh access token
    const newAccessToken = this.generateAccessToken(user._id, session.userType, user.role);
    return { accessToken: newAccessToken };
  }

  /**
   * Revoke a single refresh token session
   */
  static async revokeSession(token) {
    const result = await UserSession.findOneAndUpdate(
      { refreshToken: token },
      { isActive: false },
      { new: true }
    );
    return !!result;
  }

  /**
   * Revoke all refresh token sessions for a specific user ID
   */
  static async revokeAllUserSessions(userId) {
    const result = await UserSession.updateMany(
      { userId, isActive: true },
      { isActive: false }
    );
    return result.modifiedCount > 0;
  }
}
