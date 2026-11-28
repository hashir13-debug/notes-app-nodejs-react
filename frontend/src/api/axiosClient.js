import axios from 'axios';

const API_BASE_URL =
  (typeof process !== 'undefined' && process.env?.VITE_API_BASE_URL) ||
  'http://localhost:5001/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('notevault_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && window.location.pathname !== '/auth') {
      localStorage.removeItem('notevault_token');
      localStorage.removeItem('notevault_user');
      window.location.href = '/auth';
    }
    return Promise.reject(err);
  }
);

export default axiosClient;
