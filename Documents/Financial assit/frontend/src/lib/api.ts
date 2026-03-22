import axios from 'axios';

// Get base URL from env or use default fallback for local dev
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - adds Auth Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('finaudit_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor - handle 401s
api.interceptors.response.use((response) => {
  return response;
}, (error) => {
  if (error.response?.status === 401) {
    // Optional: clear token and redirect to login if auto-logout is desired
    localStorage.removeItem('finaudit_token');
    localStorage.removeItem('finaudit_user');
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }
  return Promise.reject(error);
});
