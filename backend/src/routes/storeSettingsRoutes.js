import express from 'express';
import { getStoreSettings, updateStoreSettings } from '../controllers/storeSettingsController.js';
import { protect, superAdminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Publicly read store settings (brand identity, shipping policies, currency)
router.get('/', getStoreSettings);

// Update store settings (SuperAdmin credentials required)
router.put('/', protect, superAdminMiddleware, updateStoreSettings);

export default router;
