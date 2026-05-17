import api from './api';

export const notificationService = {
  // Get user's notifications
  getMy: () => api.get('/notifications'),

  // Mark notifications as read
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),

  // Delete notifications
  remove: (id) => api.delete(`/notifications/${id}`),
  clearAll: () => api.delete('/notifications'),

  // Get notification preferences
  getPreferences: () => api.get('/notifications/preferences'),
  updatePreferences: (data) => api.put('/notifications/preferences', data),
};
