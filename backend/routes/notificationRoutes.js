import express from 'express';
import {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
} from '../controllers/notificationController.js';
import protect from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validate.js';

const router = express.Router();

router.get('/', protect, getMyNotifications);
router.delete('/', protect, clearAllNotifications);
router.put('/read-all', protect, markAllAsRead);
router.put('/:id/read', protect, validateObjectId('id'), markAsRead);
router.delete('/:id', protect, validateObjectId('id'), deleteNotification);

export default router;
