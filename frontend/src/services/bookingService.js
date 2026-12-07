import api from './api';

export const bookingService = {
  // User operations
  create: (data) => api.post('/bookings', data),
  getMy: () => api.get('/bookings/my'),
  getOne: (id) => api.get(`/bookings/${id}`),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),

  // Admin operations
  getAll: (params) => api.get('/bookings', { params }),
  getStats: () => api.get('/bookings/stats'),
};
