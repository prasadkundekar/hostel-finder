import api from './api';

export const reviewService = {
  // User operations
  create: (hostelId, data) => api.post(`/reviews/${hostelId}`, data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  remove: (id) => api.delete(`/reviews/${id}`),

  // Browse reviews
  getForHostel: (hostelId, params) => api.get(`/reviews/${hostelId}`, { params }),
  getForUser: () => api.get('/reviews/user/my'),

  // Admin operations
  getAll: (params) => api.get('/reviews', { params }),
};
