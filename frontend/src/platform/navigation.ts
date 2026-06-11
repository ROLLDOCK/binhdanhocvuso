/**
 * Cầu nối điều hướng cho code NGOÀI React (vd: axios interceptor).
 * Thay cho `window.location.href` — vốn gây tải lại cả trang và HỎNG trong
 * webview Zalo Mini App. `<NavigationBridge/>` đăng ký hàm navigate của
 * React Router lúc chạy.
 */
type NavigateFn = (to: string, opts?: { replace?: boolean }) => void;

let navigateFn: NavigateFn | null = null;

export function setNavigate(fn: NavigateFn | null): void {
  navigateFn = fn;
}

/** Điều hướng kiểu SPA; nếu chưa kịp đăng ký (hiếm) thì tạm gán location. */
export function navigateTo(to: string, opts?: { replace?: boolean }): void {
  if (navigateFn) navigateFn(to, opts);
  else if (typeof window !== 'undefined') window.location.assign(to);
}
