import axios, { type InternalAxiosRequestConfig } from 'axios';
import { getAccessToken, getRefreshToken, setTokens, clearAuth } from './token';
import { navigateTo } from '@/platform/navigation';

// Dùng /api tương đối (Vite proxy/Apache proxy) — không bake VITE_API_URL.
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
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
        const refreshToken = getRefreshToken();
        if (!refreshToken) throw new Error('No refresh token');
        const resp = await api.post('/auth/refresh', { refreshToken });
        const { accessToken, refreshToken: newRt } = resp.data.data;
        setTokens(accessToken, newRt);
        isRefreshing = false;
        onRefreshed(accessToken);
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch (e) {
        isRefreshing = false;
        onRefreshFailed(e);
        clearAuth();
        // Báo cho trang Login biết là phiên hết hạn (để hiện thông báo thân thiện).
        if (!window.location.pathname.includes('/login')) navigateTo('/login?expired=1', { replace: true });
        return Promise.reject(e);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
