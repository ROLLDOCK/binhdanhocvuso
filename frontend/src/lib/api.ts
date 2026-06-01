import axios, { type InternalAxiosRequestConfig } from 'axios';

// Dùng /api tương đối (Vite proxy/Apache proxy) — không bake VITE_API_URL.
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Hàng đợi tránh gọi /auth/refresh nhiều lần đồng thời (pattern theo doanthanhnien).
let isRefreshing = false;
let subscribers: { resolve: (t: string) => void; reject: (e: unknown) => void }[] = [];
const onRefreshed = (t: string) => {
  subscribers.forEach((s) => s.resolve(t));
  subscribers = [];
};
const onRefreshFailed = (e: unknown) => {
  subscribers.forEach((s) => s.reject(e));
  subscribers = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const isAuthEndpoint = original?.url?.includes('/auth/');
    if (error.response?.status === 401 && !original?._retry && !isAuthEndpoint) {
      original._retry = true;
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          subscribers.push({
            resolve: (t) => {
              original.headers.Authorization = `Bearer ${t}`;
              resolve(api(original));
            },
            reject,
          });
        });
      }
      isRefreshing = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');
        const resp = await api.post('/auth/refresh', { refreshToken });
        const { accessToken, refreshToken: newRt } = resp.data.data;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRt);
        isRefreshing = false;
        onRefreshed(accessToken);
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch (e) {
        isRefreshing = false;
        onRefreshFailed(e);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        if (!window.location.pathname.includes('/login')) window.location.href = '/login';
        return Promise.reject(e);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
