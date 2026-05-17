import api from './api';

export const userService = {
  // Profile management
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (oldPassword, newPassword) => api.post('/users/change-password', { oldPassword, newPassword }),

  // Recently viewed tracking
  addRecentlyViewed: (hostelId) => api.post(`/users/recently-viewed/${hostelId}`),
  getRecentlyViewed: () => api.get('/users/recently-viewed'),
  clearRecentlyViewed: () => api.delete('/users/recently-viewed'),

  // Admin user management
  getAll: (params) => api.get('/users', { params }),
  getOne: (id) => api.get(`/users/${id}`),
  updateRole: (id, role) => api.put(`/users/${id}/role`, { role }),
  remove: (id) => api.delete(`/users/${id}`),
};
