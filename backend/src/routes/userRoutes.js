import express from 'express';
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  promoteToAdmin
} from '../controllers/userController.js';
import { getWishlist, toggleWishlistItem } from '../controllers/wishlistController.js';
import { protect, adminMiddleware, superAdminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/wishlist').get(protect, getWishlist);
router.route('/wishlist/:id').put(protect, toggleWishlistItem);

router.route('/').get(protect, adminMiddleware, getAllUsers);
router
  .route('/:id')
  .get(protect, adminMiddleware, getUserById)
  .put(protect, adminMiddleware, updateUser)
  .delete(protect, adminMiddleware, deleteUser);

router.put('/promote-admin/:id', protect, superAdminMiddleware, promoteToAdmin);

export default router;
