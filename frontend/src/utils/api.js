/**
 * Axios instance — base URL + Authorization header injection + 401 logout.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Response interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear session and redirect to login
      sessionStorage.removeItem('hc_token');
      sessionStorage.removeItem('hc_user');
      delete api.defaults.headers.common['Authorization'];
      // Use replace so back button doesn't loop
      window.location.replace('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
