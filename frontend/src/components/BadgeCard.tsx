import { cn } from '@/lib/utils';
import { badgeIcon } from '@/lib/icons';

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
  badge: { code?: string; name: string; icon?: string | null; rarity?: string; description?: string | null };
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
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-honey-100 text-honey-600 dark:bg-slate-700 dark:text-honey-300">
        {(() => { const I = badgeIcon(badge.code); return <I className="h-7 w-7" />; })()}
      </span>
      <p className="text-sm font-bold leading-tight">{badge.name}</p>
    </div>
  );
}
