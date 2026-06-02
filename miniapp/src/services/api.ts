import axios from 'axios';

// Mini App gọi backend qua URL tuyệt đối (khai báo domain trong cấu hình Zalo Mini App).
const BASE = import.meta.env.VITE_API_BASE || 'https://YOUR_BACKEND_DOMAIN/api';

const api = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
