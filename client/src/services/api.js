import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

export const resolveFileHref = (url) => {
  if (!url) return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const origin = API_URL.replace(/\/api\/?$/, '');
  return `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
};

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = `${import.meta.env.BASE_URL}login`;
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (token, data) => api.post(`/auth/reset-password/${token}`, data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// Employees
export const employeeAPI = {
  getAll: (search) => api.get(`/employees${search ? `?search=${search}` : ''}`),
  getOne: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
  updateProfile: (data) => api.put('/employees/profile/update', data),
};

// Timesheets
export const timesheetAPI = {
  getMyEntries: (params) => api.get('/timesheets/my-entries', { params }),
  getMyStats: () => api.get('/timesheets/my-stats'),
  submit: (data) => api.post('/timesheets', data),
  update: (id, data) => api.put(`/timesheets/${id}`, data),
  delete: (id) => api.delete(`/timesheets/${id}`),
  upload: (formData) => api.post('/timesheets/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getOverview: (params) => api.get('/timesheets/overview', { params }),
};

// Holidays
export const holidayAPI = {
  getAll: (params) => api.get('/holidays', { params }),
  create: (data) => api.post('/holidays', data),
  delete: (id) => api.delete(`/holidays/${id}`),
  getWorkingHours: (params) => api.get('/holidays/working-hours', { params }),
  overrideHours: (data) => api.put('/holidays/working-hours', data),
};

// Admin
export const adminAPI = {
  createAdmin: (data) => api.post('/admin/create', data),
  getDashboardStats: () => api.get('/admin/dashboard-stats'),
  getReports: (params) => api.get('/admin/reports', { params }),
  getPlatformSettings: () => api.get('/admin/platform-settings'),
  updatePlatformSettings: (data) => api.put('/admin/platform-settings', data),
};

// Careers
export const careersAPI = {
  getPublicJobs: () => api.get('/careers/public'),
  apply: (formData) => api.post('/careers/apply', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  adminGetJobs: () => api.get('/careers/jobs'),
  adminCreateJob: (data) => api.post('/careers/jobs', data),
  adminUpdateJob: (id, data) => api.put(`/careers/jobs/${id}`, data),
  adminGetApplications: (params) => api.get('/careers/applications', { params }),
  adminUpdateApplicationStatus: (id, status) => api.put(`/careers/applications/${id}/status`, { status }),
};

export const messagesAPI = {
  getAll: () => api.get('/messages'),
  markRead: (id) => api.patch(`/messages/${id}/read`),
  deleteMsg: (id) => api.delete(`/messages/${id}`),
};

export default api;
