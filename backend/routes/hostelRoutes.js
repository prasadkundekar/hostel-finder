import express from 'express';
import {
  getHostels,
  getFeaturedHostels,
  getTrendingHostels,
  getHostel,
  createHostel,
  updateHostel,
  deleteHostel,
  adminGetAllHostels,
  updateHostelStatus,
} from '../controllers/hostelController.js';
import protect from '../middleware/auth.js';
import adminAuth from '../middleware/adminAuth.js';

const router = express.Router();

// Public routes
router.get('/', getHostels);
router.get('/featured', getFeaturedHostels);
router.get('/trending', getTrendingHostels);
router.get('/:id', getHostel);

// Protected routes (admin/owner)
router.post('/', protect, createHostel);
router.put('/:id', protect, updateHostel);
router.delete('/:id', protect, deleteHostel);

// Admin routes
router.get('/admin/all', protect, adminAuth, adminGetAllHostels);
router.put('/admin/:id/status', protect, adminAuth, updateHostelStatus);

export default router;
