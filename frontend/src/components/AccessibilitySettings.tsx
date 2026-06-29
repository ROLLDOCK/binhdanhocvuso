import { useState } from 'react';
import { Minus, Plus, Volume2, Contrast } from 'lucide-react';
import { RATE_STEPS, getSpeechRate, setSpeechRate, rateLabel } from '@/lib/speechRate';
import { isHighContrast, applyHighContrast } from '@/lib/contrast';
import { useSpeech } from '@/hooks/useSpeech';
import { Card } from '@/components/ui/card';

/** Chỉnh tốc độ Ong Số đọc to (cho người lớn tuổi nghe rõ hơn). */
export function SpeechRateControl() {
  const [rate, setRate] = useState(getSpeechRate());
  const { speak } = useSpeech();
  const idx = (RATE_STEPS as readonly number[]).indexOf(rate);
  const set = (i: number) => {
    const next = RATE_STEPS[Math.max(0, Math.min(RATE_STEPS.length - 1, i))];
    setSpeechRate(next);
    setRate(next);
    speak('Ong Số đọc thử với tốc độ này', 'rate-demo'); // nghe thử ngay
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-lg font-bold">
          <Volume2 className="h-6 w-6 text-honey-600" /> Tốc độ đọc
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => set(idx - 1)}
            disabled={idx <= 0}
            aria-label="Đọc chậm hơn"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-honey-100 text-honey-700 disabled:opacity-40 dark:bg-slate-700 dark:text-honey-200"
          >
            <Minus className="h-6 w-6" />
          </button>
          <span className="w-24 text-center font-bold">{rateLabel(rate)}</span>
          <button
            onClick={() => set(idx + 1)}
            disabled={idx >= RATE_STEPS.length - 1}
            aria-label="Đọc nhanh hơn"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-honey-100 text-honey-700 disabled:opacity-40 dark:bg-slate-700 dark:text-honey-200"
          >
            <Plus className="h-6 w-6" />
          </button>
        </div>
      </div>
    </Card>
  );
}

/** Bật/tắt chế độ siêu tương phản (vàng trên nền đen) cho người mắt kém. */
export function HighContrastToggle() {
  const [on, setOn] = useState(isHighContrast());
  const toggle = () => {
    const next = !on;
    applyHighContrast(next);
    setOn(next);
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-lg font-bold">
          <Contrast className="h-6 w-6 text-honey-600" /> Siêu tương phản
        </span>
        <button
          onClick={toggle}
          role="switch"
          aria-checked={on}
          aria-label="Bật/tắt chế độ siêu tương phản"
          className={`relative h-9 w-16 shrink-0 rounded-full transition ${on ? 'bg-honey-500' : 'bg-slate-300 dark:bg-slate-600'}`}
        >
          <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${on ? 'left-8' : 'left-1'}`} />
        </button>
      </div>
    </Card>
  );
}
