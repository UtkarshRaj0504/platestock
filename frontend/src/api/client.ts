import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';


// Ensure baseURL includes /api/v1 properly without falling back to localhost in deployed builds
const configuredUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const envUrl = configuredUrl || (import.meta.env.DEV || isLocalHost ? 'http://localhost:8000' : '');
const baseURL = envUrl
  ? envUrl.endsWith('/api/v1')
    ? envUrl
    : `${envUrl}/api/v1`
  : '/api/v1';

export const isApiUrlConfigured = Boolean(configuredUrl) || import.meta.env.DEV || isLocalHost;
export const apiBaseURL = baseURL;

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
