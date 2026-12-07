import api from './api';

export const hostelService = {
  // Browsing
  getAll: (params) => api.get('/hostels', { params }),
  getFeatured: () => api.get('/hostels/featured'),
  getTrending: () => api.get('/hostels/trending'),
  search: (params) => api.get('/hostels', { params }),
  getOne: (id) => api.get(`/hostels/${id}`),

  // Owner/Admin CRUD
  create: (data) => api.post('/hostels', data),
  update: (id, data) => api.put(`/hostels/${id}`, data),
  remove: (id) => api.delete(`/hostels/${id}`),

  // Admin operations
  adminGetAll: (params) => api.get('/hostels/admin/all', { params }),
  updateStatus: (id, status, extra = {}) =>
    api.put(`/hostels/admin/${id}/status`, { status, ...extra }),
};
