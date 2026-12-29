import asyncHandler from 'express-async-handler';
import Coupon from '../models/Coupon.js';
import CouponUsage from '../models/CouponUsage.js';
import { logAdminAction } from '../utils/auditLogger.js';

// @desc    Create a new coupon
// @route   POST /api/v1/coupons
// @access  Private (Admin or SuperAdmin)
export const createCoupon = asyncHandler(async (req, res) => {
  const {
    code,
    type,
    value,
    minOrderValue,
    maxDiscountAmount,
    usageLimitTotal,
    usageLimitPerUser,
    validFrom,
    validUntil,
    applicableCategories,
    applicableProducts,
  } = req.body;

  if (!code || !value) {
    res.status(400);
    throw new Error('Coupon code and discount value are required.');
  }

  const cleanCode = code.trim().toUpperCase();

  // Check uniqueness
  const exists = await Coupon.findOne({ code: cleanCode });
  if (exists) {
    res.status(400);
    throw new Error(`A coupon with the code "${cleanCode}" already exists.`);
  }

  const coupon = await Coupon.create({
    code: cleanCode,
    type: type || 'percentage',
    value: Number(value),
    minOrderValue: Number(minOrderValue || 0),
    maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : undefined,
    usageLimitTotal: Number(usageLimitTotal || 100),
    usageLimitPerUser: Number(usageLimitPerUser || 1),
    usedCount: 0,
    validFrom: validFrom ? new Date(validFrom) : undefined,
    validUntil: validUntil ? new Date(validUntil) : undefined,
    applicableCategories: Array.isArray(applicableCategories) ? applicableCategories : [],
    applicableProducts: Array.isArray(applicableProducts) ? applicableProducts : [],
    isActive: true,
  });

  // Log admin action
  await logAdminAction(req.user._id, 'COUPON_CREATED', 'Coupon', coupon._id, { code: coupon.code });

  res.status(201).json(coupon);
});

// @desc    Get all coupons list
// @route   GET /api/v1/coupons
// @access  Private (Admin or SuperAdmin)
export const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find({})
    .populate('applicableProducts', 'name')
    .sort({ createdAt: -1 });
  res.json(coupons);
});

// @desc    Update a coupon
// @route   PUT /api/v1/coupons/:id
// @access  Private (Admin or SuperAdmin)
export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);

  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found.');
  }

  coupon.type = req.body.type || coupon.type;
  coupon.value = req.body.value !== undefined ? Number(req.body.value) : coupon.value;
  coupon.minOrderValue = req.body.minOrderValue !== undefined ? Number(req.body.minOrderValue) : coupon.minOrderValue;
  coupon.maxDiscountAmount = req.body.maxDiscountAmount !== undefined ? Number(req.body.maxDiscountAmount) : coupon.maxDiscountAmount;
  coupon.usageLimitTotal = req.body.usageLimitTotal !== undefined ? Number(req.body.usageLimitTotal) : coupon.usageLimitTotal;
  coupon.usageLimitPerUser = req.body.usageLimitPerUser !== undefined ? Number(req.body.usageLimitPerUser) : coupon.usageLimitPerUser;
  coupon.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : coupon.isActive;

  if (req.body.validFrom) coupon.validFrom = new Date(req.body.validFrom);
  if (req.body.validUntil) coupon.validUntil = new Date(req.body.validUntil);
  if (req.body.applicableCategories) coupon.applicableCategories = req.body.applicableCategories;
  if (req.body.applicableProducts) coupon.applicableProducts = req.body.applicableProducts;

  const updated = await coupon.save();

  // Log admin action
  await logAdminAction(req.user._id, 'COUPON_UPDATED', 'Coupon', coupon._id, { code: coupon.code });

  res.json(updated);
});

// @desc    Delete a coupon
// @route   DELETE /api/v1/coupons/:id
// @access  Private (Admin or SuperAdmin)
export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);

  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found.');
  }

  await Coupon.deleteOne({ _id: coupon._id });

  // Log admin action
  await logAdminAction(req.user._id, 'COUPON_DELETED', 'Coupon', coupon._id, { code: coupon.code });

  res.json({ success: true, message: 'Coupon successfully deleted.' });
});

// @desc    Validate and apply coupon to cart
// @route   POST /api/v1/cart/apply-coupon
// @access  Private (Customer)
export const applyCouponCode = asyncHandler(async (req, res) => {
  const { code, cartTotal, cartItems } = req.body;

  if (!code || cartTotal === undefined) {
    res.status(400);
    throw new Error('Please specify coupon code and cart total value.');
  }

  const cleanCode = code.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: cleanCode, isActive: true });

  if (!coupon) {
    res.status(404);
    throw new Error('This coupon code is invalid or expired.');
  }

  // 1. Verify Date Range Validity
  const now = new Date();
  if (coupon.validFrom && now < coupon.validFrom) {
    res.status(400);
    throw new Error(`This coupon is not active yet. Valid from: ${coupon.validFrom.toLocaleDateString()}`);
  }
  if (coupon.validUntil && now > coupon.validUntil) {
    res.status(400);
    throw new Error('This coupon code has expired.');
  }

  // 2. Verify Minimum Order Threshold
  if (cartTotal < coupon.minOrderValue) {
    res.status(400);
    throw new Error(`A minimum order value of ₹${coupon.minOrderValue} is required to apply this coupon.`);
  }

  // 3. Verify Global Redemption Limits
  if (coupon.usedCount >= coupon.usageLimitTotal) {
    res.status(400);
    throw new Error('This coupon code has reached its global redemption limit.');
  }

  // 4. Verify Per-User Redemption Limits
  const userRedemptionsCount = await CouponUsage.countDocuments({
    coupon: coupon._id,
    user: req.user._id,
  });

  if (userRedemptionsCount >= coupon.usageLimitPerUser) {
    res.status(400);
    throw new Error(`You have reached the maximum redemption limit (${coupon.usageLimitPerUser}) for this coupon.`);
  }

  // 5. Verify Product/Category Eligibility Restrictions
  if (coupon.applicableProducts.length > 0 || coupon.applicableCategories.length > 0) {
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      res.status(400);
      throw new Error('Coupon is product-restricted but no cart items were provided for verification.');
    }

    let isEligible = false;
    for (const item of cartItems) {
      const prodId = item.productId || item.product;
      const catId = item.category;

      const matchesProduct = coupon.applicableProducts.some(
        (id) => id.toString() === prodId.toString()
      );
      const matchesCategory = coupon.applicableCategories.some(
        (id) => id.toString() === catId?.toString()
      );

      if (matchesProduct || matchesCategory) {
        isEligible = true;
        break;
      }
    }

    if (!isEligible) {
      res.status(400);
      throw new Error('None of the items in your cart are eligible for this coupon discount.');
    }
  }

  // 6. Calculate Discount
  let discount = 0;
  if (coupon.type === 'percentage') {
    discount = (cartTotal * coupon.value) / 100;
    if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
      discount = coupon.maxDiscountAmount;
    }
  } else {
    discount = coupon.value;
  }

  discount = Math.min(discount, cartTotal);
  const finalPrice = cartTotal - discount;

  res.json({
    success: true,
    code: coupon.code,
    discountAmount: Math.round(discount),
    finalPrice: Math.round(finalPrice),
  });
});
