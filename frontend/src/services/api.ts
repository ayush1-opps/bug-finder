import axios from 'axios';
import { useAuthStore } from '@/stores';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && error.response?.data?.code === 'TOKEN_EXPIRED' && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        const { data } = await axios.post(`${API_URL}/auth/refresh-token`, { refreshToken });
        useAuthStore.getState().setTokens(data.accessToken, data.refreshToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch {
        useAuthStore.getState().logout();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  refreshToken: (refreshToken: string) => api.post('/auth/refresh-token', { refreshToken }),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data: any) => api.post('/auth/reset-password', data),
  verifyEmail: (token: string) => api.post('/auth/verify-email', { token }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

// Users API
export const usersAPI = {
  getAll: (params?: any) => api.get('/users', { params }),
  getById: (id: string) => api.get(`/users/${id}`),
  updateProfile: (data: any) => api.put('/users/profile', data),
  updateAvatar: (file: File) => { const fd = new FormData(); fd.append('avatar', file); return api.put('/users/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); },
  changePassword: (data: any) => api.put('/users/change-password', data),
  updateRole: (id: string, role: string) => api.put(`/users/${id}/role`, { role }),
  toggleActive: (id: string) => api.put(`/users/${id}/toggle-active`),
  delete: (id: string) => api.delete(`/users/${id}`),
};

// Projects API
export const projectsAPI = {
  getAll: (params?: any) => api.get('/projects', { params }),
  getById: (id: string) => api.get(`/projects/${id}`),
  create: (data: any) => api.post('/projects', data),
  update: (id: string, data: any) => api.put(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`),
  addTeamMember: (id: string, userId: string) => api.post(`/projects/${id}/team`, { userId }),
  removeTeamMember: (id: string, userId: string) => api.delete(`/projects/${id}/team/${userId}`),
  updateMilestone: (id: string, data: any) => api.put(`/projects/${id}/milestones`, data),
};

// Bugs API
export const bugsAPI = {
  getAll: (params?: any) => api.get('/bugs', { params }),
  getById: (id: string) => api.get(`/bugs/${id}`),
  create: (data: FormData) => api.post('/bugs', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: string, data: any) => api.put(`/bugs/${id}`, data),
  delete: (id: string) => api.delete(`/bugs/${id}`),
  assign: (id: string, assigneeId: string) => api.put(`/bugs/${id}/assign`, { assigneeId }),
  updateStatus: (id: string, status: string) => api.put(`/bugs/${id}/status`, { status }),
  export: (params?: any) => api.get('/bugs/export', { params }),
};

// Comments API
export const commentsAPI = {
  getByBug: (bugId: string) => api.get(`/comments/bug/${bugId}`),
  create: (data: any) => api.post('/comments', data),
  update: (id: string, content: string) => api.put(`/comments/${id}`, { content }),
  delete: (id: string) => api.delete(`/comments/${id}`),
};

// Reports API
export const reportsAPI = {
  getAll: (params?: any) => api.get('/reports', { params }),
  getById: (id: string) => api.get(`/reports/${id}`),
  create: (data: any) => api.post('/reports', data),
  export: (id: string, format: string) => api.get(`/reports/${id}/export`, { params: { format } }),
  delete: (id: string) => api.delete(`/reports/${id}`),
};

// Analytics API
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getProjectAnalytics: (projectId: string) => api.get(`/analytics/project/${projectId}`),
};

// Notifications API
export const notificationsAPI = {
  getAll: (params?: any) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id: string) => api.delete(`/notifications/${id}`),
};

// Settings API
export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data: any) => api.put('/settings', data),
};

// Analyzer API
export const analyzerAPI = {
  analyze: (url: string) => api.post('/analyzer', { url }),
};

export default api;
