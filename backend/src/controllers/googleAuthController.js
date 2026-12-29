import { OAuth2Client } from 'google-auth-library';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import { TokenService } from '../services/TokenService.js';

// @desc    Google OAuth Login/Signup for customers
// @route   POST /api/v1/auth/google
// @access  Public
export const googleAuth = asyncHandler(async (req, res) => {
  const { token } = req.body;

  if (!token) {
    res.status(400);
    throw new Error('No Google token provided');
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    res.status(503);
    throw new Error('Google Sign-In is not configured on the server (missing GOOGLE_CLIENT_ID).');
  }

  const client = new OAuth2Client(clientId);

  let payload;
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: clientId,
    });
    payload = ticket.getPayload();
  } catch (error) {
    res.status(401);
    throw new Error('Invalid or expired Google credential.');
  }

  const { sub: googleId, email, name } = payload || {};
  if (!email || !googleId) {
    res.status(400);
    throw new Error('Google account did not provide a valid email address.');
  }

  const cleanEmail = email.trim().toLowerCase();
  let user = await User.findOne({ email: cleanEmail });

  if (user) {
    let changed = false;
    if (!user.googleId) {
      user.googleId = googleId;
      changed = true;
    }
    if (!user.isEmailVerified) {
      user.isEmailVerified = true;
      changed = true;
    }
    if (changed) {
      await user.save();
    }
  } else {
    user = await User.create({
      name: name?.trim() || cleanEmail.split('@')[0],
      email: cleanEmail,
      googleId,
      role: 'customer',
      isEmailVerified: true,
    });
  }

  const accessToken = TokenService.generateAccessToken(user._id, 'customer', user.role);
  const refreshToken = await TokenService.createSession(
    user._id,
    'customer',
    req.ip || '',
    req.headers['user-agent'] || ''
  );

  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    _id: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
    accessToken,
    refreshToken,
  });
});
