/** Tốc độ đọc to (TTS) — cho người lớn tuổi chỉnh chậm lại. Lưu qua platform/storage. */
import { storage } from '@/platform/storage';

export const RATE_STEPS = [0.7, 0.85, 1, 1.15] as const;
export const DEFAULT_RATE = 0.85;
const KEY = 'speechRate';

export function getSpeechRate(): number {
  const v = Number(storage.get(KEY));
  return (RATE_STEPS as readonly number[]).includes(v) ? v : DEFAULT_RATE;
}

export function setSpeechRate(rate: number): void {
  storage.set(KEY, String(rate));
}

export function rateLabel(rate: number): string {
  return rate <= 0.7 ? 'Chậm' : rate === 0.85 ? 'Vừa' : rate === 1 ? 'Bình thường' : 'Nhanh';
}
