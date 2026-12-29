import express from 'express';
import { getWarehouses, createWarehouse, updateWarehouse, deleteWarehouse } from '../controllers/warehouseController.js';
import { protect, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getWarehouses)
  .post(protect, adminMiddleware, createWarehouse);

router.route('/:id')
  .put(protect, adminMiddleware, updateWarehouse)
  .delete(protect, adminMiddleware, deleteWarehouse);

export default router;
