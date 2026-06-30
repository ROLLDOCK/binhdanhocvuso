import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Star } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { skillIcon } from '@/lib/icons';

export interface SkillCardData {
  id: number;
  name: string;
  icon?: string | null;
  category?: string | null;
  difficulty: number;
  xpReward: number;
  progress?: { progressPercent: number } | null;
}

export function SkillCard({ skill }: { skill: SkillCardData }) {
  const pct = skill.progress?.progressPercent ?? 0;
  const done = pct >= 100;
  return (
    <Link
      to={`/skill/${skill.id}`}
      className={cn(
        'flex items-center gap-4 rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md dark:bg-slate-800',
        done ? 'border-green-300' : 'border-slate-200 dark:border-slate-700',
      )}
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-honey-100 text-honey-700 dark:bg-slate-700 dark:text-honey-200">
        {done ? <CheckCircle2 className="h-8 w-8 text-green-600" /> : (() => { const I = skillIcon(skill.category); return <I className="h-7 w-7" />; })()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-lg font-bold">{skill.name}</p>
        <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
          <span className="flex items-center gap-0.5">
            {Array.from({ length: skill.difficulty }).map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-honey-400 text-honey-400" />
            ))}
          </span>
          <span>· +{skill.xpReward} điểm</span>
        </div>
        <Progress value={pct} className="mt-2 h-3" />
      </div>
      <ChevronRight className="h-6 w-6 shrink-0 text-slate-400" />
    </Link>
  );
}
