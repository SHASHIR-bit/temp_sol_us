import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Careers API for public frontend
export const careersAPI = {
  getPublicJobs: () => api.get('/careers/public'),
  getPublicJob: (jobId) => api.get(`/careers/public/${jobId}`),
  apply: (formData) => api.post('/careers/apply', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// Contact messages API for public frontend
export const messagesAPI = {
  send: (data) => api.post('/messages', data),
};

export default api;
