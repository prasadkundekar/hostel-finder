import express from 'express';
import {
  updateProfile,
  deleteOwnAccount,
  applyForOwner,
  getOwnerApplications,
  reviewOwnerApplication,
  addRecentlyViewed,
  getRecentlyViewed,
  clearRecentlyViewed,
  getAllUsers,
  deleteUser,
} from '../controllers/userController.js';
import protect from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import validate, { validateObjectId } from '../middleware/validate.js';
import {
  updateProfileValidator,
  applyOwnerValidator,
  reviewOwnerApplicationValidator,
  adminUsersQueryValidator,
} from '../validators/userValidator.js';

const router = express.Router();

router.put('/profile', protect, updateProfileValidator, validate, updateProfile);
router.delete('/profile', protect, deleteOwnAccount);
router.post('/apply-owner', protect, applyOwnerValidator, validate, applyForOwner);

router.post('/recently-viewed/:hostelId', protect, validateObjectId('hostelId'), addRecentlyViewed);
router.get('/recently-viewed', protect, getRecentlyViewed);
router.delete('/recently-viewed', protect, clearRecentlyViewed);

// Admin routes
router.get('/owner-applications', protect, authorize('admin'), adminUsersQueryValidator, validate, getOwnerApplications);
router.put(
  '/:id/owner-status',
  protect,
  authorize('admin'),
  validateObjectId('id'),
  reviewOwnerApplicationValidator,
  validate,
  reviewOwnerApplication
);
router.get('/', protect, authorize('admin'), adminUsersQueryValidator, validate, getAllUsers);
router.delete('/:id', protect, authorize('admin'), validateObjectId('id'), deleteUser);

export default router;
