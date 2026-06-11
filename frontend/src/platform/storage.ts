/**
 * Lưu trữ key-value ĐỒNG BỘ, độc lập nền tảng — nguồn truy cập duy nhất.
 *
 * - Web: dùng `localStorage`.
 * - Zalo Mini App (KHÔNG có localStorage): tự rơi về bộ nhớ tạm (Map) — vẫn chạy,
 *   chỉ mất dữ liệu khi đóng app. Khi convert, thay phần ruột bằng `nativeStorage`
 *   của `zmp-sdk`: hydrate vào `mem` lúc khởi động rồi ghi đè 2 nhánh bên dưới.
 *   Chữ ký hàm (get/set/remove) KHÔNG đổi → nơi gọi không phải sửa.
 */
const mem = new Map<string, string>();

// Kiểm tra localStorage thật sự ghi được (Zalo / trình duyệt riêng tư có thể chặn).
const ls: Storage | null = (() => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probe = '__bd_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return window.localStorage;
    }
  } catch {
    /* không dùng được → fallback bộ nhớ */
  }
  return null;
})();

export const storage = {
  get(key: string): string | null {
    if (ls) return ls.getItem(key);
    return mem.has(key) ? mem.get(key)! : null;
  },
  set(key: string, value: string): void {
    if (ls) ls.setItem(key, value);
    else mem.set(key, value);
  },
  remove(key: string): void {
    if (ls) ls.removeItem(key);
    else mem.delete(key);
  },
  /** true nếu lưu lâu dài được (web). false = đang dùng bộ nhớ tạm (vd Zalo). */
  isPersistent: ls !== null,
};
