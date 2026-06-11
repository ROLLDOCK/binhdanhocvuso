import { Volume2, Square } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Nút "Nghe" (đọc to) — presentational. Trạng thái `active` + `onToggle` do trang cha
 * truyền xuống (1 instance useSpeech / trang) để các nút đồng bộ với nhau.
 * Vùng chạm ≥44px; biến thể `pill` có nhãn chữ cho người ít quen biểu tượng.
 */
export function SpeakButton({
  active,
  onToggle,
  label = 'Nghe',
  variant = 'icon',
  className,
}: {
  active: boolean;
  onToggle: () => void;
  label?: string;
  variant?: 'icon' | 'pill';
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={active ? 'Dừng đọc' : `Đọc to: ${label}`}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-honey-100 font-bold text-honey-700 shadow-sm transition active:scale-95 dark:bg-slate-700 dark:text-honey-200',
        variant === 'pill' ? 'h-11 px-4 text-base' : 'h-11 w-11',
        className,
      )}
    >
      {active ? <Square className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      {variant === 'pill' && <span>{active ? 'Dừng' : '🔊 Nghe'}</span>}
    </button>
  );
}
