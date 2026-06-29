/** Chế độ siêu tương phản (vàng trên nền đen) cho người mắt kém. Lưu qua platform/storage. */
import { storage } from '@/platform/storage';

const KEY = 'highContrast';

export function isHighContrast(): boolean {
  return storage.get(KEY) === '1';
}

export function applyHighContrast(on: boolean): void {
  document.documentElement.classList.toggle('hc', on);
  storage.set(KEY, on ? '1' : '0');
}

/** Gọi khi khởi động để áp chế độ đã lưu. */
export function initContrast(): void {
  if (isHighContrast()) document.documentElement.classList.add('hc');
}
