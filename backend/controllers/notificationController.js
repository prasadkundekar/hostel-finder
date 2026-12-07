import * as notificationService from '../services/notificationService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getMyNotifications = async (req, res, next) => {
  try {
    const result = await notificationService.getUserNotifications(req.user._id);
    return sendSuccess(res, { data: result });
  } catch (error) {
    return next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markNotificationAsRead(req.user._id, req.params.id);
    return sendSuccess(res, { data: { notification } });
  } catch (error) {
    return next(error);
  }
};

export const markAllAsRead = async (req, res, next) => {
  try {
    await notificationService.markAllNotificationsAsRead(req.user._id);
    return sendSuccess(res, { message: 'All notifications marked as read' });
  } catch (error) {
    return next(error);
  }
};

export const deleteNotification = async (req, res, next) => {
  try {
    await notificationService.deleteNotification(req.user._id, req.params.id);
    return sendSuccess(res, { message: 'Notification deleted' });
  } catch (error) {
    return next(error);
  }
};

export const clearAllNotifications = async (req, res, next) => {
  try {
    await notificationService.clearAllNotifications(req.user._id);
    return sendSuccess(res, { message: 'All notifications cleared' });
  } catch (error) {
    return next(error);
  }
};
