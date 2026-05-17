import api from './api';

export const favoriteService = {
  // Toggle favorite status
  toggle: (hostelId) => api.post(`/favorites/${hostelId}`),

  // Get user's favorites
  getMy: () => api.get('/favorites'),

  // Check if hostel is favorited
  check: (hostelId) => api.get(`/favorites/check/${hostelId}`),

  // Remove a favorite
  remove: (hostelId) => api.delete(`/favorites/${hostelId}`),
};
