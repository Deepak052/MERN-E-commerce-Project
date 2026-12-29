import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Product from '../models/Product.js';

// @desc    Get user wishlist
// @route   GET /api/v1/users/wishlist
// @access  Private
export const getWishlist = asyncHandler(async (req, res) => {
  const Model = req.userType === 'admin' ? (await import('../models/AdminUser.js')).default : User;

  const user = await Model.findById(req.user._id).populate(
    'wishlist',
    'name price discountPrice images stock'
  );

  if (!user) {
    return res.json([]);
  }

  res.json(user.wishlist || []);
});

// @desc    Add or remove product from wishlist
// @route   PUT /api/v1/users/wishlist/:id
// @access  Private
export const toggleWishlistItem = asyncHandler(async (req, res) => {
  const Model = req.userType === 'admin' ? (await import('../models/AdminUser.js')).default : User;

  const user = await Model.findById(req.user._id);
  const productId = req.params.id;

  if (!user) {
    res.status(404);
    throw new Error('Account profile not found.');
  }

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  // Ensure wishlist array is initialized
  if (!user.wishlist) {
    user.wishlist = [];
  }

  const alreadyAdded = user.wishlist.some((id) => id.toString() === productId.toString());

  if (alreadyAdded) {
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId.toString());
  } else {
    user.wishlist.push(productId);
  }

  await user.save();
  res.json({
    message: alreadyAdded ? 'Removed from wishlist' : 'Added to wishlist',
    wishlist: user.wishlist,
  });
});
