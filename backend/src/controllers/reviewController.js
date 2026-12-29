import asyncHandler from 'express-async-handler';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import { sendSuccess } from '../utils/response.js';

// @desc    Get all reviews for a product
// @route   GET /api/v1/products/:productId/reviews
// @access  Public
export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  res.json(reviews);
});

// @desc    Create a new product review
// @route   POST /api/v1/products/:productId/reviews
// @access  Private (Customer)
export const createProductReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const productId = req.params.productId;

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  // Check duplicate review
  const alreadyReviewed = await Review.findOne({
    product: productId,
    user: req.user._id,
  });

  if (alreadyReviewed) {
    res.status(400);
    throw new Error('You have already submitted a review for this product.');
  }

  // Verify that the customer has a delivered order containing this product
  const Order = (await import('../models/Order.js')).default;
  const hasPurchasedAndDelivered = await Order.findOne({
    user: req.user._id,
    orderStatus: 'delivered',
    'items.product': productId,
  });

  if (!hasPurchasedAndDelivered) {
    res.status(400);
    throw new Error('You can only review products that you have purchased and that have been successfully delivered.');
  }

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    rating: Number(rating),
    comment,
  });

  // Calculate and update ratings summary on product document
  const reviews = await Review.find({ product: productId });
  product.ratingsCount = reviews.length;
  product.ratingsAverage =
    reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;

  await product.save();

  res.status(201).json(review);
});

// @desc    Delete a review (Admin moderation)
// @route   DELETE /api/v1/products/:productId/reviews/:id
// @access  Private (Admin/Superadmin)
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found.');
  }

  const productId = review.product;
  await review.deleteOne();

  // Recalculate average rating on product
  const product = await Product.findById(productId);
  if (product) {
    const reviews = await Review.find({ product: productId });
    product.ratingsCount = reviews.length;
    product.ratingsAverage = reviews.length > 0 
      ? reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length 
      : 0;
    await product.save();
  }

  res.json({ message: 'Review successfully removed' });
});
