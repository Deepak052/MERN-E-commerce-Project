import asyncHandler from 'express-async-handler';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

// @desc    Get logged-in user's cart
// @route   GET /api/v1/cart
// @access  Private
export const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate({
    path: 'items.product',
    select: 'name price discountPrice images stock',
  });

  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: [],
    });
  }

  res.json(cart);
});

// @desc    Update cart items in database
// @route   PUT /api/v1/cart
// @access  Private
export const updateCart = asyncHandler(async (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items)) {
    res.status(400);
    throw new Error('Please provide items array');
  }

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = new Cart({
      user: req.user._id,
    });
  }

  const cleanItems = [];
  for (const item of items) {
    const prodId = item.productId || item.product;
    if (prodId && item.quantity > 0) {
      const product = await Product.findById(prodId);
      if (product) {
        cleanItems.push({
          product: product._id,
          quantity: Number(item.quantity),
          priceAtAdd: product.discountPrice || product.price,
        });
      }
    }
  }

  cart.items = cleanItems;
  await cart.save();

  const populatedCart = await cart.populate({
    path: 'items.product',
    select: 'name price discountPrice images stock',
  });

  res.json(populatedCart);
});

// @desc    Merge guest cart items with database cart on login
// @route   POST /api/v1/cart/merge
// @access  Private
export const mergeCart = asyncHandler(async (req, res) => {
  const { guestItems } = req.body;

  if (!Array.isArray(guestItems)) {
    res.status(400);
    throw new Error('Please specify guestItems array');
  }

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = new Cart({
      user: req.user._id,
      items: [],
    });
  }

  for (const guestItem of guestItems) {
    const prodId = guestItem.productId || guestItem.product;
    if (!prodId) continue;

    const product = await Product.findById(prodId);
    if (!product) continue;

    const existingIndex = cart.items.findIndex(
      (item) => item.product.toString() === prodId.toString()
    );

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += Number(guestItem.quantity);
      cart.items[existingIndex].priceAtAdd = product.discountPrice || product.price;
    } else {
      cart.items.push({
        product: prodId,
        quantity: Number(guestItem.quantity),
        priceAtAdd: product.discountPrice || product.price,
      });
    }
  }

  await cart.save();

  const populatedCart = await cart.populate({
    path: 'items.product',
    select: 'name price discountPrice images stock',
  });

  res.json(populatedCart);
});
