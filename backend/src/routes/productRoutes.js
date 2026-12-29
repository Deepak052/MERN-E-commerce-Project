import express from 'express';
import productController from '../modules/product/controllers/ProductController.js';
import { getTrendingProducts, getLatestProducts } from '../controllers/productController.js';
import { protect, adminMiddleware, vendorMiddleware, requirePermission } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

import { cache, invalidateCache } from '../middleware/cacheMiddleware.js';

const router = express.Router();

// Public catalog routes
router.get('/', cache(120), productController.getProducts);
router.get('/trending', cache(300), getTrendingProducts);
router.get('/latest', cache(300), getLatestProducts);
router.get('/:id', cache(120), productController.getProductById);

// Administrative catalog CRUD
router.post('/uploads', protect, adminMiddleware, upload.array('images', 10), (req, res) => {
  const urls = req.files.map((file) => file.path || file.url);
  res.json({ success: true, urls });
});

router.post('/', protect, adminMiddleware, invalidateCache(['*products*', '*layout*']), upload.array('images', 5), productController.createProduct);
router.put('/:id', protect, adminMiddleware, invalidateCache(['*products*', '*layout*']), upload.array('images', 5), productController.updateProduct);
router.delete('/:id', protect, adminMiddleware, invalidateCache(['*products*', '*layout*']), productController.deleteProduct);

// Reviews Sub-resource
import { getProductReviews, createProductReview, deleteReview } from '../controllers/reviewController.js';
router.route('/:productId/reviews')
  .get(getProductReviews)
  .post(protect, createProductReview);
router.route('/:productId/reviews/:id')
  .delete(protect, vendorMiddleware, requirePermission('reviews', 'delete'), deleteReview);

export default router;
