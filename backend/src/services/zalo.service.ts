/**
 * Zalo OA / Mini App service.
 * Dùng cho đăng nhập Zalo Mini App: frontend (zmp-sdk) lấy access token + (tùy chọn)
 * phone token, gửi lên backend; backend xác minh với Zalo Graph API.
 *
 * Cần .env: ZALO_APP_ID, ZALO_APP_SECRET (lấy ở developers.zalo.me / mini.zalo.me).
 */

export const zaloConfigured = (): boolean => !!process.env.ZALO_APP_SECRET;

export interface ZaloProfile {
  zaloId: string;
  name?: string;
  avatar?: string;
}

/** Xác minh access token của người dùng Zalo, lấy hồ sơ cơ bản. */
export async function verifyZaloLogin(accessToken: string): Promise<ZaloProfile> {
  const url = `https://graph.zalo.me/v2.0/me?access_token=${encodeURIComponent(accessToken)}&fields=id,name,picture`;
  const res = await fetch(url);
  const data: any = await res.json().catch(() => ({}));
  if (!data?.id) {
    const err = new Error(data?.message || 'Access token Zalo không hợp lệ') as Error & { status?: number };
    err.status = 401;
    throw err;
  }
  return { zaloId: String(data.id), name: data.name, avatar: data?.picture?.data?.url };
}

/**
 * Đổi phone token (từ zmp getPhoneNumber) lấy số điện thoại thật.
 * Cần ZALO_APP_SECRET. Trả null nếu chưa cấu hình hoặc không lấy được.
 */
export async function getZaloPhone(accessToken: string, phoneToken: string): Promise<string | null> {
  const secret = process.env.ZALO_APP_SECRET;
  if (!secret) return null;
  const res = await fetch('https://graph.zalo.me/v2.0/me/info', {
    headers: { access_token: accessToken, code: phoneToken, secret_key: secret },
  });
  const data: any = await res.json().catch(() => ({}));
  return data?.data?.number ?? null;
}

/** (Tùy chọn) Gửi thông báo qua Zalo OA — bật khi có ZALO_OA_ACCESS_TOKEN. */
export async function sendZaloMessage(_zaloId: string, _message: string): Promise<void> {
  if (!process.env.ZALO_OA_ACCESS_TOKEN) return;
  // TODO: gọi Zalo OA send message API khi cần.
}
