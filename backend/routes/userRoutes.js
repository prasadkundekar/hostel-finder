import express from 'express';
import {
  updateProfile,
  addRecentlyViewed,
  getRecentlyViewed,
  getAllUsers,
  deleteUser,
} from '../controllers/userController.js';
import protect from '../middleware/auth.js';
import adminAuth from '../middleware/adminAuth.js';

const router = express.Router();

router.put('/profile', protect, updateProfile);
router.post('/recently-viewed/:hostelId', protect, addRecentlyViewed);
router.get('/recently-viewed', protect, getRecentlyViewed);
router.get('/', protect, adminAuth, getAllUsers);
router.delete('/:id', protect, adminAuth, deleteUser);

export default router;
