import api from './api';

export const userService = {
  // Profile management
  updateProfile: (data) => api.put('/users/profile', data),
  deleteAccount: () => api.delete('/users/profile'),
  applyForOwner: (data) => api.post('/users/apply-owner', data),

  // Recently viewed tracking
  addRecentlyViewed: (hostelId) => api.post(`/users/recently-viewed/${hostelId}`),
  getRecentlyViewed: () => api.get('/users/recently-viewed'),
  clearRecentlyViewed: () => api.delete('/users/recently-viewed'),

  // Admin user & owner application management
  getAll: (params) => api.get('/users', { params }),
  getOwnerApplications: (params) => api.get('/users/owner-applications', { params }),
  reviewOwnerApplication: (id, status, rejectionReason) =>
    api.put(`/users/${id}/owner-status`, { status, rejectionReason }),
  remove: (id) => api.delete(`/users/${id}`),
};
