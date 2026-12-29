import express from 'express';
import { getBrands, createBrand, updateBrand, deleteBrand } from '../controllers/brandController.js';
import { protect, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getBrands)
  .post(protect, adminMiddleware, createBrand);

router.route('/:id')
  .put(protect, adminMiddleware, updateBrand)
  .delete(protect, adminMiddleware, deleteBrand);

export default router;
