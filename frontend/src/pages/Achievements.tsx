import { useEffect, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';

interface Group {
  icon: string;
  title: string;
  unit: string;
  steps: number[];
  value: number;
}

function MilestoneCard({ g }: { g: Group }) {
  // Mốc kế tiếp chưa đạt (nếu đạt hết thì là mốc cuối).
  const nextStep = g.steps.find((s) => g.value < s) ?? g.steps[g.steps.length - 1];
  const prevStep = [...g.steps].reverse().find((s) => g.value >= s) ?? 0;
  const pct = Math.max(0, Math.min(100, Math.round(((g.value - prevStep) / Math.max(1, nextStep - prevStep)) * 100)));
  const allDone = g.value >= g.steps[g.steps.length - 1];

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-lg font-bold">
          <span className="text-2xl">{g.icon}</span> {g.title}
        </span>
        <span className="text-lg font-extrabold text-honey-700">{g.value} {g.unit}</span>
      </div>

      <Progress value={pct} />
      <p className="text-base text-slate-500">
        {allDone ? '🏆 Bạn đã đạt mốc cao nhất! Tuyệt vời.' : `Còn ${nextStep - g.value} ${g.unit} nữa để đạt mốc ${nextStep}`}
      </p>

      <div className="flex flex-wrap gap-2">
        {g.steps.map((s) => {
          const done = g.value >= s;
          return (
            <span
              key={s}
              className={
                'flex items-center gap-1 rounded-full px-3 py-1.5 text-base font-bold ' +
                (done
                  ? 'bg-honey-500 text-white'
                  : 'bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-400')
              }
            >
              {done && <Check className="h-4 w-4" />} {s}
            </span>
          );
        })}
      </div>
    </Card>
  );
}

export default function Achievements() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/me/progress').then((r) => setProgress(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading || !progress) return <Spinner label="Đang tải công trạng..." />;

  const groups: Group[] = [
    { icon: '📚', title: 'Kỹ năng hoàn thành', unit: 'kỹ năng', steps: [1, 5, 10, 20], value: progress.completedSkills ?? 0 },
    { icon: '✨', title: 'Điểm tích luỹ', unit: 'điểm', steps: [200, 500, 1000, 2000], value: user?.totalXp ?? 0 },
    { icon: '🔥', title: 'Ngày học liên tiếp', unit: 'ngày', steps: [3, 7, 30], value: user?.currentStreak ?? 0 },
  ];

  return (
    <div className="flex flex-col gap-4">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 font-semibold text-honey-700">
        <ArrowLeft className="h-5 w-5" /> Quay lại
      </button>
      <div>
        <h1 className="text-2xl font-extrabold">🎖️ Công trạng</h1>
        <p className="text-slate-500">Theo dõi các cột mốc bạn đang chinh phục</p>
      </div>
      {groups.map((g) => (
        <MilestoneCard key={g.title} g={g} />
      ))}
    </div>
  );
}
