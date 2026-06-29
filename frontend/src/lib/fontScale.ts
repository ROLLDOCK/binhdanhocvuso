/** Điều chỉnh cỡ chữ nền (html font-size) cho người cần chữ to hơn. Lưu qua platform/storage. */
import { storage } from '@/platform/storage';

export const FONT_STEPS = [15, 17, 19, 21, 24] as const;
export const DEFAULT_FONT = 17;
const KEY = 'fontScalePx';

export function getFontPx(): number {
  const v = Number(storage.get(KEY));
  return FONT_STEPS.includes(v as any) ? v : DEFAULT_FONT;
}

export function applyFontPx(px: number): void {
  document.documentElement.style.fontSize = `${px}px`;
  storage.set(KEY, String(px));
}

/** Gọi khi khởi động để áp cỡ chữ đã lưu. */
export function initFontScale(): void {
  document.documentElement.style.fontSize = `${getFontPx()}px`;
}
