/**
 * Nguồn duy nhất truy cập token/người dùng đăng nhập.
 * Dùng lớp `platform/storage` (web: localStorage; Zalo Mini App: tự rơi về bộ
 * nhớ tạm) → đổi nền tảng không phải sửa file này.
 */
import { storage } from '@/platform/storage';

const ACCESS = 'accessToken';
const REFRESH = 'refreshToken';
const USER = 'user';

export const getAccessToken = (): string | null => storage.get(ACCESS);
export const getRefreshToken = (): string | null => storage.get(REFRESH);
export const setTokens = (access: string, refresh: string): void => {
  storage.set(ACCESS, access);
  storage.set(REFRESH, refresh);
};
export const getStoredUserRaw = (): string | null => storage.get(USER);
export const setStoredUser = (user: unknown): void => storage.set(USER, JSON.stringify(user));
export const clearAuth = (): void => {
  storage.remove(ACCESS);
  storage.remove(REFRESH);
  storage.remove(USER);
};
