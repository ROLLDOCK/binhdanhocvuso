import { getAccessToken, getPhoneNumber } from 'zmp-sdk/apis';
import api from './api';

export interface MiniUser {
  id: number;
  fullName: string;
  totalXp: number;
  currentStreak: number;
  level?: { name: string } | null;
}

/**
 * Đăng nhập Zalo Mini App:
 * 1) Lấy access token người dùng (zmp-sdk).
 * 2) (Tùy chọn) lấy phone token nếu user đồng ý chia sẻ SĐT.
 * 3) Gửi lên backend /auth/zalo-login -> nhận JWT hệ thống.
 */
export async function loginWithZalo(): Promise<MiniUser> {
  const accessToken = (await (getAccessToken as any)()) as string;

  let phoneToken: string | undefined;
  try {
    const r: any = await (getPhoneNumber as any)();
    phoneToken = r?.token;
  } catch {
    /* user không chia sẻ SĐT -> bỏ qua */
  }

  const { data } = await api.post('/auth/zalo-login', { accessToken, phoneToken });
  localStorage.setItem('accessToken', data.data.accessToken);
  localStorage.setItem('refreshToken', data.data.refreshToken);
  localStorage.setItem('user', JSON.stringify(data.data.user));
  return data.data.user as MiniUser;
}

export function getStoredUser(): MiniUser | null {
  const raw = localStorage.getItem('user');
  return raw ? (JSON.parse(raw) as MiniUser) : null;
}
