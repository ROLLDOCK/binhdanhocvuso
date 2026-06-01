import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export interface SkillCardData {
  id: number;
  name: string;
  icon?: string | null;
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
        'flex items-center gap-4 rounded-3xl border bg-white p-4 shadow-sm transition hover:shadow-md dark:bg-slate-800',
        done ? 'border-green-300' : 'border-honey-100 dark:border-slate-700',
      )}
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-honey-100 text-3xl dark:bg-slate-700">
        {done ? <CheckCircle2 className="h-8 w-8 text-green-600" /> : (skill.icon ?? '📘')}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-lg font-bold">{skill.name}</p>
        <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
          <span>{'⭐'.repeat(skill.difficulty)}</span>
          <span>· +{skill.xpReward} điểm</span>
        </div>
        <Progress value={pct} className="mt-2 h-3" />
      </div>
      <ChevronRight className="h-6 w-6 shrink-0 text-slate-400" />
    </Link>
  );
}
