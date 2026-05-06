import axios from 'axios';
import toast from 'react-hot-toast';

// Base API client — proxied through Vite to API Gateway
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Direct service URLs for dev (bypass gateway)
const userApi = axios.create({ baseURL: 'http://localhost:8081/api', headers: { 'Content-Type': 'application/json' }, timeout: 15000 });
const grievanceApi = axios.create({ baseURL: 'http://localhost:8082/api', headers: { 'Content-Type': 'application/json' }, timeout: 15000 });
const aiApi = axios.create({ baseURL: 'http://localhost:8090/api/ai', headers: { 'Content-Type': 'application/json' }, timeout: 30000 });
const auditApi = axios.create({ baseURL: 'http://localhost:8084/api', headers: { 'Content-Type': 'application/json' }, timeout: 15000 });
const analyticsApi = axios.create({ baseURL: 'http://localhost:8085/api', headers: { 'Content-Type': 'application/json' }, timeout: 15000 });

// Request interceptor — attach JWT token
const attachToken = (config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

[api, userApi, grievanceApi, auditApi, analyticsApi].forEach(client => {
  client.interceptors.request.use(attachToken);
  client.interceptors.response.use(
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
});

// ==================== AUTH APIs ====================
export const authService = {
  register: (data) => userApi.post('/auth/register', data),
  login: (data) => userApi.post('/auth/login', data),
  getMe: () => userApi.get('/users/me'),
  updateProfile: (data) => userApi.put('/users/me', data),
  getAllUsers: () => userApi.get('/users'),
  updateUserRole: (userId, data) => userApi.put(`/users/${userId}/role`, data),
};

// ==================== GRIEVANCE APIs ====================
export const grievanceService = {
  submit: (data) => grievanceApi.post('/grievances', data),
  getAll: (page = 0, size = 20) => grievanceApi.get(`/grievances?page=${page}&size=${size}`),
  getById: (id) => grievanceApi.get(`/grievances/${id}`),
  updateStatus: (id, data) => grievanceApi.put(`/grievances/${id}/status`, data),
  assign: (id, data) => grievanceApi.put(`/grievances/${id}/assign`, data),
  escalate: (id) => grievanceApi.put(`/grievances/${id}/escalate`),
  overrideAi: (id, data) => grievanceApi.put(`/grievances/${id}/ai-override`, data),
  submitFeedback: (id, data) => grievanceApi.post(`/grievances/${id}/feedback`, data),
  getReviewQueue: (page = 0) => grievanceApi.get(`/grievances/review-queue?page=${page}&size=20`),
  getDepartments: () => grievanceApi.get('/departments'),
  createDepartment: (data) => grievanceApi.post('/departments', data),
  updateSla: (id, slaHours) => grievanceApi.put(`/departments/${id}/sla`, { slaHours }),
};

// ==================== AI APIs ====================
export const aiService = {
  classify: (data) => aiApi.post('/classify', data),
  predictPriority: (data) => aiApi.post('/priority', data),
  detectDuplicates: (data) => aiApi.post('/detect-duplicates', data),
  health: () => aiApi.get('/health'),
};

// ==================== ANALYTICS APIs ====================
export const analyticsService = {
  getDashboard: () => analyticsApi.get('/analytics/dashboard'),
};

// ==================== AUDIT APIs ====================
export const auditService = {
  getLogs: (page = 0) => auditApi.get(`/audit/logs?page=${page}&size=50`),
  getLogsByEntity: (entityId) => auditApi.get(`/audit/logs/${entityId}`),
};

export default api;
