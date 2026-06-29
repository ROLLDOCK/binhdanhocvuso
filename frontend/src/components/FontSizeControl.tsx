import { useState } from 'react';
import { Minus, Plus, Type } from 'lucide-react';
import { FONT_STEPS, getFontPx, applyFontPx } from '@/lib/fontScale';
import { Card } from '@/components/ui/card';

/** Hàng chỉnh cỡ chữ A− / A+ cho người lớn tuổi. Đặt trong Profile (Cài đặt). */
export function FontSizeControl() {
  const [px, setPx] = useState(getFontPx());
  const idx = FONT_STEPS.indexOf(px as (typeof FONT_STEPS)[number]);
  const set = (i: number) => {
    const next = FONT_STEPS[Math.max(0, Math.min(FONT_STEPS.length - 1, i))];
    applyFontPx(next);
    setPx(next);
  };
  const label = px <= 15 ? 'Nhỏ' : px === 17 ? 'Vừa' : px === 19 ? 'Lớn' : px === 21 ? 'Rất lớn' : 'Cực lớn';

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-lg font-bold">
          <Type className="h-6 w-6 text-honey-600" /> Cỡ chữ
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => set(idx - 1)}
            disabled={idx <= 0}
            aria-label="Giảm cỡ chữ"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-honey-100 text-honey-700 disabled:opacity-40 dark:bg-slate-700 dark:text-honey-200"
          >
            <Minus className="h-6 w-6" />
          </button>
          <span className="w-20 text-center font-bold">{label}</span>
          <button
            onClick={() => set(idx + 1)}
            disabled={idx >= FONT_STEPS.length - 1}
            aria-label="Tăng cỡ chữ"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-honey-100 text-honey-700 disabled:opacity-40 dark:bg-slate-700 dark:text-honey-200"
          >
            <Plus className="h-6 w-6" />
          </button>
        </div>
      </div>
    </Card>
  );
}
