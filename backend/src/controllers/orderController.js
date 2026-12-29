import asyncHandler from 'express-async-handler';
import crypto from 'crypto';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import CouponUsage from '../models/CouponUsage.js';
import StoreSettings from '../models/StoreSettings.js';
import defaultPaymentGateway from '../services/payment/index.js';
import { decrypt } from '../utils/encryption.js';
import { logAdminAction } from '../utils/auditLogger.js';

/**
 * Helper to deduct stock on product (and matching variant SKU if present)
 */
const deductOrderStock = async (items) => {
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) continue;
    product.stock = Math.max(0, product.stock - item.quantity);
    if (item.sku && Array.isArray(product.variants) && product.variants.length > 0) {
      const variant = product.variants.find((v) => v.sku === item.sku);
      if (variant) {
        variant.stock = Math.max(0, variant.stock - item.quantity);
      }
    }
    await product.save();
  }
};

/**
 * Helper to atomically record coupon redemption
 */
const recordCouponUsage = async (order) => {
  if (!order.couponApplied) return;
  await Coupon.findOneAndUpdate(
    {
      _id: order.couponApplied,
      isActive: true,
      $expr: { $lt: ['$usedCount', '$usageLimitTotal'] },
    },
    { $inc: { usedCount: 1 } }
  );
  await CouponUsage.create({
    coupon: order.couponApplied,
    user: order.user,
    order: order._id,
  });
};

/**
 * Helper to compute estimated delivery date (+days from base date)
 */
const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

/**
 * Helper to generate unique human-readable order numbers
 */
const generateOrderNumber = () => {
  const dateStr = Date.now().toString().slice(-6);
  const randStr = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SS-${dateStr}-${randStr}`;
};

// @desc    Checkout customer cart and create Razorpay order
// @route   POST /api/v1/orders/checkout
// @access  Private (Customer)
export const checkoutOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod, couponCode } = req.body;

  if (!orderItems || orderItems.length === 0) {
    res.status(400);
    throw new Error('Please add items to your cart to proceed.');
  }

  // 1. Re-calculate and verify total pricing directly from the database
  let subtotal = 0;
  const verifiedItems = [];

  for (const item of orderItems) {
    const product = await Product.findById(item.product || item.productId);
    if (!product || !product.isActive) {
      res.status(404);
      throw new Error(`Product "${item.name}" is no longer available.`);
    }

    if (product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for product "${product.name}". Available: ${product.stock}`);
    }

    const price = product.discountPrice || product.price;
    subtotal += price * item.quantity;
    verifiedItems.push({
      product: product._id,
      name: item.name || product.name,
      price,
      quantity: item.quantity,
      image: item.image || (product.images && product.images[0]) || '',
      sku: item.sku || product.sku || ''
    });
  }

  // 2. Validate Coupon eligibility server-side
  let discount = 0;
  let couponAppliedId = null;

  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (coupon) {
      const now = new Date();
      const validFromOk = !coupon.validFrom || now >= coupon.validFrom;
      const validUntilOk = !coupon.validUntil || now <= coupon.validUntil;
      const minOrderOk = subtotal >= coupon.minOrderValue;
      const totalLimitOk = coupon.usedCount < coupon.usageLimitTotal;

      if (validFromOk && validUntilOk && minOrderOk && totalLimitOk) {
        if (coupon.type === 'percentage') {
          discount = (subtotal * coupon.value) / 100;
          if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
            discount = coupon.maxDiscountAmount;
          }
        } else {
          discount = coupon.value;
        }
        discount = Math.min(discount, subtotal);
        couponAppliedId = coupon._id;
      }
    }
  }

  // 3. Load store settings for tax and shipping configuration (matches Checkout UI)
  const settings = await StoreSettings.findOne();
  const flatShipping = settings?.shippingFlatFee ?? 99;
  const taxPercentage = settings?.taxPercentage ?? 18;
  const shippingFee = subtotal > 1500 ? 0 : flatShipping; // Free shipping above 1500 INR
  const taxPrice = Math.round((taxPercentage / 100) * subtotal);
  const total = Math.max(0, subtotal + taxPrice + shippingFee - discount);

  const orderNumber = generateOrderNumber();
  const estimatedDeliveryDate = addDays(new Date(), 5);

  // 4. Create Order document
  const order = await Order.create({
    orderNumber,
    user: req.user._id,
    items: verifiedItems,
    shippingAddress,
    subtotal,
    discount,
    couponApplied: couponAppliedId,
    shippingFee,
    total,
    paymentStatus: 'pending',
    paymentMethod: paymentMethod || 'razorpay',
    orderStatus: 'placed',
    estimatedDeliveryDate,
    statusHistory: [{ status: 'placed', note: 'Order successfully placed.' }],
  });

  // 5. Initialize Razorpay order
  if (order.paymentMethod === 'razorpay') {
    const { keyId } = await defaultPaymentGateway.getCredentials();

    const gatewayOrder = await defaultPaymentGateway.createOrder({
      amount: Math.round(total * 100), // paisa
      currency: settings?.currency || 'INR',
      receipt: order._id.toString(),
    });

    order.razorpay = {
      orderId: gatewayOrder.id,
    };
    await order.save();

    return res.status(201).json({
      orderId: order._id,
      orderNumber: order.orderNumber,
      gatewayOrderId: gatewayOrder.id,
      amount: gatewayOrder.amount,
      currency: gatewayOrder.currency,
      keyId, // Public key loaded dynamically
      subtotal,
      taxPrice,
      shippingFee,
      discount,
      total,
      estimatedDeliveryDate: order.estimatedDeliveryDate,
    });
  }

  // Fallback for Cash on Delivery (COD)
  if (order.paymentMethod === 'cod') {
    await deductOrderStock(verifiedItems);
    await recordCouponUsage(order);

    return res.status(201).json({
      message: 'Cash on delivery order created successfully.',
      orderId: order._id,
      orderNumber: order.orderNumber,
      subtotal,
      taxPrice,
      shippingFee,
      discount,
      total,
      estimatedDeliveryDate: order.estimatedDeliveryDate,
    });
  }

  res.status(400);
  throw new Error('Unsupported payment method.');
});

// @desc    Verify signature response and finalize payment
// @route   POST /api/v1/orders/verify
// @access  Private (Customer)
export const verifyPaymentSignature = asyncHandler(async (req, res) => {
  const { orderId, paymentId, signature } = req.body;

  if (!orderId || !paymentId || !signature) {
    res.status(400);
    throw new Error('Verification parameters orderId, paymentId, and signature are required.');
  }

  const order = await Order.findOne({ 'razorpay.orderId': orderId });
  if (!order) {
    res.status(404);
    throw new Error('Checkout order not found.');
  }

  // Cryptographic Timing-Safe Signature Verification
  const isValid = await defaultPaymentGateway.verifySignature({
    paymentId,
    orderId,
    signature,
  });

  if (!isValid) {
    res.status(400);
    throw new Error('Security Error: Payment signature mismatch. Verification failed.');
  }

  // Prevent duplicate payment confirmations
  if (order.paymentStatus !== 'paid') {
    order.paymentStatus = 'paid';
    order.razorpay = {
      ...(order.razorpay?.toObject ? order.razorpay.toObject() : order.razorpay || {}),
      orderId,
      paymentId,
      signature,
    };
    order.orderStatus = 'confirmed';
    order.statusHistory.push({
      status: 'confirmed',
      note: 'Payment successfully captured via Razorpay widget.',
    });
    await order.save();

    await deductOrderStock(order.items);
    await recordCouponUsage(order);
  }

  res.json({
    success: true,
    message: 'Payment verified successfully.',
    order,
  });
});

// @desc    Process refund on order (Superadmin/Staff Admin action)
// @route   POST /api/v1/orders/:id/refund
// @access  Private (Admin or SuperAdmin)
export const refundOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const order = await Order.findById(id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.paymentStatus !== 'paid' || !order.razorpay?.paymentId) {
    res.status(400);
    throw new Error('Refunds can only be issued on paid checkout orders.');
  }

  if (order.paymentStatus === 'refunded') {
    res.status(400);
    throw new Error('This order has already been refunded.');
  }

  // Trigger refund via Razorpay APIs
  const refundResponse = await defaultPaymentGateway.refund({
    paymentId: order.razorpay.paymentId,
    amount: Math.round(order.total * 100), // full refund in paisa
  });

  order.paymentStatus = 'refunded';
  order.orderStatus = 'cancelled';
  order.statusHistory.push({
    status: 'cancelled',
    note: `Refund issued by ${req.user.name} (Refund ID: ${refundResponse.refundId}).`,
  });
  await order.save();

  // Log to Audit Log
  await logAdminAction(
    req.user._id,
    'ORDER_REFUNDED',
    'Order',
    order._id,
    { refundId: refundResponse.refundId, amountRefunded: order.total }
  );

  res.json({
    success: true,
    message: 'Refund successfully completed.',
    order,
  });
});

// @desc    Razorpay Webhook receiver (Idempotent updates)
// @route   POST /api/v1/webhooks/razorpay
// @access  Public
export const handleRazorpayWebhook = asyncHandler(async (req, res) => {
  // Resolve webhook secret from StoreSettings or .env
  const settings = await StoreSettings.findOne();
  const webhookSecret = settings?.razorpayKeySecretEncrypted
    ? decrypt(settings.razorpayKeySecretEncrypted)
    : process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.warn('⚠️ Webhook secret is not configured. Webhook processing skipped.');
    return res.status(400).json({ error: 'Webhook secret missing.' });
  }

  // Cryptographic signature check (timing-safe)
  const signature = req.headers['x-razorpay-signature'];
  if (!signature || !req.rawBody) {
    return res.status(400).json({ error: 'Missing webhook signature or raw body.' });
  }
  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(req.rawBody)
    .digest('hex');

  const sigValid =
    signature.length === expectedSignature.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));

  if (!sigValid) {
    return res.status(400).json({ error: 'Signature verification failed' });
  }

  const { event, payload } = req.body;
  console.log(`[WEBHOOK] [RAZORPAY] Received event: ${event}`);

  if (event === 'payment.captured') {
    const rzpOrderId = payload.payment.entity.order_id;
    const rzpPaymentId = payload.payment.entity.id;

    const order = await Order.findOne({ 'razorpay.orderId': rzpOrderId });
    if (order && order.paymentStatus !== 'paid') {
      order.paymentStatus = 'paid';
      order.razorpay = {
        ...(order.razorpay?.toObject ? order.razorpay.toObject() : order.razorpay || {}),
        orderId: rzpOrderId,
        paymentId: rzpPaymentId,
      };
      order.orderStatus = 'confirmed';
      order.statusHistory.push({
        status: 'confirmed',
        note: 'Payment successfully captured via Webhook callback.',
      });
      await order.save();

      await deductOrderStock(order.items);
      await recordCouponUsage(order);
    }
  } else if (event === 'refund.processed') {
    const rzpPaymentId = payload.refund.entity.payment_id;
    const rzpRefundId = payload.refund.entity.id;

    const order = await Order.findOne({ 'razorpay.paymentId': rzpPaymentId });
    if (order && order.paymentStatus !== 'refunded') {
      order.paymentStatus = 'refunded';
      order.orderStatus = 'cancelled';
      order.statusHistory.push({
        status: 'cancelled',
        note: `Full refund processed via Razorpay dashboard (Refund ID: ${rzpRefundId}).`,
      });
      await order.save();
    }
  }

  res.status(200).json({ success: true, status: 'processed' });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('items.product', 'images name sku')
    .sort({ createdAt: -1 });
  res.json(orders);
});

// @desc    Get order details
// @route   GET /api/v1/orders/:id
// @access  Private
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('items.product', 'name sku images')
    .lean();

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Guard access
  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.userType !== 'admin'
  ) {
    res.status(403);
    throw new Error('Forbidden: Unauthorized to view this order details.');
  }

  res.json(order);
});

// @desc    Get all orders (Admin console view)
// @route   GET /api/v1/orders
// @access  Private (Admin or SuperAdmin)
export const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({})
    .populate('user', 'name email')
    .populate('items.product', 'images name sku')
    .sort({ createdAt: -1 })
    .lean();

  res.json(orders);
});

// @desc    Update order shipment status (Admin console view)
// @route   PUT /api/v1/orders/:id/status
// @access  Private (Admin or SuperAdmin)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, note, estimatedDeliveryDate } = req.body;

  const order = await Order.findById(id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found.');
  }

  order.orderStatus = status;
  if (estimatedDeliveryDate) {
    order.estimatedDeliveryDate = new Date(estimatedDeliveryDate);
  } else if (status === 'shipped' && !order.estimatedDeliveryDate) {
    order.estimatedDeliveryDate = addDays(new Date(), 3);
  } else if (status === 'delivered') {
    order.estimatedDeliveryDate = new Date();
  }
  order.statusHistory.push({
    status,
    note: note || `Order status updated to ${status}.`,
  });
  await order.save();

  // Log to Audit Log
  await logAdminAction(
    req.user._id,
    'ORDER_STATUS_UPDATED',
    'Order',
    order._id,
    { status, note }
  );

  res.json(order);
});
