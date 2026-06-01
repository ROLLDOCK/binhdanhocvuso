import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 p-8 text-honey-600">
      <Loader2 className={cn('h-10 w-10 animate-spin', className)} />
      {label && <p className="text-lg font-medium text-slate-500">{label}</p>}
    </div>
  );
}
