/**
 * Zalo OA service — SCAFFOLD cho MVP (chưa bật).
 * Đặt nền để sau này thêm đăng nhập Zalo Mini App + gửi thông báo qua Zalo OA,
 * tái dùng mô hình từ dự án doanthanhnien (services/zalo.service.js).
 *
 * Khi kích hoạt: cấu hình ZALO_APP_ID, ZALO_APP_SECRET, ZALO_OA_ACCESS_TOKEN trong .env
 * rồi hiện thực các hàm dưới đây.
 */

export const zaloEnabled = (): boolean => !!process.env.ZALO_OA_ACCESS_TOKEN;

export async function verifyZaloLogin(_accessToken: string): Promise<{ zaloId: string; name?: string }> {
  // TODO: gọi Zalo Graph API để lấy hồ sơ người dùng từ access token.
  throw new Error('Đăng nhập Zalo chưa được bật ở phiên bản MVP.');
}

export async function sendZaloMessage(_zaloId: string, _message: string): Promise<void> {
  // TODO: gọi Zalo OA send message API.
  if (!zaloEnabled()) return;
}
