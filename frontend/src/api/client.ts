import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';


// Ensure baseURL includes /api/v1 properly
const envUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const baseURL = envUrl.endsWith('/api/v1') ? envUrl : `${envUrl.replace(/\/+$/, '')}/api/v1`;

const client = axios.create({
  baseURL,
});

// Request interceptor: attach JWT token to all requests
client.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {

    const token = localStorage.getItem('token');
    if (token && token !== 'undefined' && token !== 'null') {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: only redirect to login if 401 occurs outside of /login
client.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      const isAuthEndpoint = error.config?.url?.includes('/auth/login');
      const isAlreadyOnLogin = window.location.pathname === '/login';

      if (!isAuthEndpoint && !isAlreadyOnLogin) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default client;
