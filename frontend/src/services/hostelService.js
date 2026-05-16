import api from './api';

export const hostelService = {
  getAll: (params) => api.get('/hostels', { params }),
  getFeatured: () => api.get('/hostels/featured'),
  getTrending: () => api.get('/hostels/trending'),
  getOne: (id) => api.get(`/hostels/${id}`),
  create: (data) => api.post('/hostels', data),
  update: (id, data) => api.put(`/hostels/${id}`, data),
  remove: (id) => api.delete(`/hostels/${id}`),
  adminGetAll: (params) => api.get('/hostels/admin/all', { params }),
  updateStatus: (id, status) => api.put(`/hostels/admin/${id}/status`, { status }),
};

export const bookingService = {
  create: (data) => api.post('/bookings', data),
  getMy: () => api.get('/bookings/my'),
  getOne: (id) => api.get(`/bookings/${id}`),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
  getAll: (params) => api.get('/bookings', { params }),
  getStats: () => api.get('/bookings/stats'),
};

export const reviewService = {
  getForHostel: (hostelId, params) => api.get(`/reviews/${hostelId}`, { params }),
  create: (hostelId, data) => api.post(`/reviews/${hostelId}`, data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  remove: (id) => api.delete(`/reviews/${id}`),
};

export const favoriteService = {
  toggle: (hostelId) => api.post(`/favorites/${hostelId}`),
  getMy: () => api.get('/favorites'),
  check: (hostelId) => api.get(`/favorites/check/${hostelId}`),
};

export const userService = {
  updateProfile: (data) => api.put('/users/profile', data),
  addRecentlyViewed: (hostelId) => api.post(`/users/recently-viewed/${hostelId}`),
  getRecentlyViewed: () => api.get('/users/recently-viewed'),
  getAll: (params) => api.get('/users', { params }),
  remove: (id) => api.delete(`/users/${id}`),
};

export const notificationService = {
  getMy: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};
