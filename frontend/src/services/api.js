import axios from 'axios';
import toast from 'react-hot-toast';

// Base API client — proxied through Vite to API Gateway
export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Request interceptor — attach JWT token
const attachToken = (config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

api.interceptors.request.use(attachToken);
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
      toast.error('Session expired. Please login again.');
    }
    return Promise.reject(err);
  }
);

// ==================== AUTH APIs ====================
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me', data),
  getAllUsers: () => api.get('/users'),
  updateUserRole: (userId, data) => api.put(`/users/${userId}/role`, data),
  getUserById: (id) => api.get(`/users/${id}`),
  getAllOfficers: () => api.get('/users/officers'),
  getOfficersByDept: (deptId) => api.get(`/users/department/${deptId}/officers`),
};

// ==================== GRIEVANCE APIs ====================
export const grievanceService = {
  submit: (data) => api.post('/grievances', data),
  getAll: (page = 0, size = 20) => api.get(`/grievances?page=${page}&size=${size}`),
  getById: (id) => api.get(`/grievances/${id}`),
  updateStatus: (id, data) => api.put(`/grievances/${id}/status`, data),
  assign: (id, data) => api.put(`/grievances/${id}/assign`, data),
  escalate: (id) => api.put(`/grievances/${id}/escalate`),
  overrideAi: (id, data) => api.put(`/grievances/${id}/ai-override`, data),
  submitFeedback: (id, data) => api.post(`/grievances/${id}/feedback`, data),
  getReviewQueue: (page = 0) => api.get(`/grievances/review-queue?page=${page}&size=20`),
  getDepartments: () => api.get('/departments'),
  createDepartment: (data) => api.post('/departments', data),
  updateSla: (id, slaHours) => api.put(`/departments/${id}/sla`, { slaHours }),
  getHistory: (id) => api.get(`/grievances/${id}/history`),
  getStats: () => api.get('/grievances/stats'),
  getFeedback: (id) => api.get(`/grievances/${id}/feedback`),
  getAllFeedback: (page = 0, size = 20) => api.get(`/grievances/feedback/all?page=${page}&size=${size}`),
};

// ==================== AI APIs ====================
export const aiService = {
  classify: (data) => api.post('/ai/classify', data),
  predictPriority: (data) => api.post('/ai/priority', data),
  detectDuplicates: (data) => api.post('/ai/detect-duplicates', data),
  health: () => api.get('/ai/health'),
};

// ==================== ANALYTICS APIs ====================
export const analyticsService = {
  getDashboard: () => api.get('/analytics/dashboard'),
};

// ==================== AUDIT APIs ====================
export const auditService = {
  getLogs: (page = 0) => api.get(`/audit/logs?page=${page}&size=50`),
  getLogsByEntity: (entityId) => api.get(`/audit/logs/${entityId}`),
};

export default api;
