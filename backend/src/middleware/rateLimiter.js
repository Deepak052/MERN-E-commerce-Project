import rateLimit from 'express-rate-limit';

// Standard rate limit configurations using built-in IP resolution
const createLimiter = (windowMs, limit, message) => {
  return rateLimit({
    windowMs,
    limit,
    message: {
      success: false,
      message,
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

export const authLimiter = createLimiter(
  15 * 60 * 1000, // 15 minutes
  15, // 15 login/register attempts
  'Too many login or registration attempts from this IP. Please retry after 15 minutes.'
);

export const otpLimiter = createLimiter(
  15 * 60 * 1000, // 15 minutes
  5, // 5 OTP dispatches
  'Too many verification OTP requests from this IP. Please wait 15 minutes.'
);

export const couponLimiter = createLimiter(
  15 * 60 * 1000, // 15 minutes
  10, // 10 coupon applications
  'Too many coupon application attempts. Please slow down and try again.'
);
