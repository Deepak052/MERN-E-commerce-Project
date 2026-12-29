import express from 'express';
import { getAttributes, createAttribute, updateAttribute, deleteAttribute } from '../controllers/attributeController.js';
import { protect, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getAttributes)
  .post(protect, adminMiddleware, createAttribute);

router.route('/:id')
  .put(protect, adminMiddleware, updateAttribute)
  .delete(protect, adminMiddleware, deleteAttribute);

export default router;
