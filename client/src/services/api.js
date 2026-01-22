import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  updateAvatar: (formData) => api.put('/auth/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  changePassword: (data) => api.put('/auth/password', data)
};

// Video API
export const videoAPI = {
  getVideos: (params) => api.get('/videos', { params }),
  getVideo: (id) => api.get(`/videos/${id}`),
  getTrending: (limit) => api.get('/videos/trending', { params: { limit } }),
  getFeed: (params) => api.get('/videos/feed', { params }),
  getMyVideos: (params) => api.get('/videos/my-videos', { params }),
  getRelated: (id, limit) => api.get(`/videos/${id}/related`, { params: { limit } }),
  upload: (formData, onProgress) => api.post('/videos/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress
  }),
  update: (id, data) => api.put(`/videos/${id}`, data),
  delete: (id) => api.delete(`/videos/${id}`),
  incrementView: (id) => api.post(`/videos/${id}/view`),
  like: (id) => api.post(`/videos/${id}/like`),
  dislike: (id) => api.post(`/videos/${id}/dislike`),
  updateThumbnail: (id, formData) => api.put(`/videos/${id}/thumbnail`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  report: (id, data) => api.post(`/videos/${id}/report`, data)
};

// Channel API
export const channelAPI = {
  getChannel: (id) => api.get(`/channels/${id}`),
  getChannelVideos: (id, params) => api.get(`/channels/${id}/videos`, { params }),
  subscribe: (id) => api.post(`/channels/${id}/subscribe`),
  getSubscriptions: () => api.get('/channels/subscriptions'),
  getChannelPlaylists: (id) => api.get(`/channels/${id}/playlists`)
};

// Comment API
export const commentAPI = {
  getComments: (videoId, params) => api.get(`/videos/${videoId}/comments`, { params }),
  addComment: (videoId, data) => api.post(`/videos/${videoId}/comments`, data),
  getReplies: (commentId) => api.get(`/comments/${commentId}/replies`),
  updateComment: (id, data) => api.put(`/comments/${id}`, data),
  deleteComment: (id) => api.delete(`/comments/${id}`),
  likeComment: (id) => api.post(`/comments/${id}/like`)
};

// Playlist API
export const playlistAPI = {
  getMyPlaylists: () => api.get('/playlists'),
  getPlaylist: (id) => api.get(`/playlists/${id}`),
  create: (data) => api.post('/playlists', data),
  update: (id, data) => api.put(`/playlists/${id}`, data),
  delete: (id) => api.delete(`/playlists/${id}`),
  addVideo: (id, videoId) => api.post(`/playlists/${id}/videos`, { videoId }),
  removeVideo: (id, videoId) => api.delete(`/playlists/${id}/videos/${videoId}`)
};

// Notification API
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`)
};

// Admin API
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getPendingVideos: (params) => api.get('/admin/pending', { params }),
  approveVideo: (id, notes) => api.put(`/admin/videos/${id}/approve`, { notes }),
  rejectVideo: (id, reason) => api.put(`/admin/videos/${id}/reject`, { reason }),
  getReports: (params) => api.get('/admin/reports', { params }),
  reviewReport: (id, data) => api.put(`/admin/reports/${id}`, data),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role })
};

export default api;
