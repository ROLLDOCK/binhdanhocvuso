import { Award } from 'lucide-react';
import { cn } from '@/lib/utils';

const rarityRing: Record<string, string> = {
  common: 'ring-slate-200',
  rare: 'ring-blue-300',
  epic: 'ring-purple-300',
  legendary: 'ring-amber-400',
};

export function BadgeCard({
  badge,
  earned,
}: {
  badge: { name: string; icon?: string | null; rarity?: string; description?: string | null };
  earned?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-1 rounded-2xl border bg-white p-4 text-center shadow-sm ring-2 dark:bg-slate-800',
        rarityRing[badge.rarity ?? 'common'],
        earned ? '' : 'opacity-40 grayscale',
      )}
      title={badge.description ?? ''}
    >
      <div className="text-4xl">{badge.icon ?? <Award className="h-9 w-9 text-honey-600" />}</div>
      <p className="text-sm font-bold leading-tight">{badge.name}</p>
    </div>
  );
}
