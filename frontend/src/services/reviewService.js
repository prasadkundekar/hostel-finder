import api from './api';

export const reviewService = {
  create: (hostelId, data) => api.post(`/reviews/${hostelId}`, data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  remove: (id) => api.delete(`/reviews/${id}`),
  getForHostel: (hostelId, params) => api.get(`/reviews/${hostelId}`, { params }),
};
