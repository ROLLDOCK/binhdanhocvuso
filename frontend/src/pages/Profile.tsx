import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Flame, Trophy, BookCheck, Clock, User, Award, Medal } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';
import { FontSizeControl } from '@/components/FontSizeControl';
import { SpeechRateControl, HighContrastToggle } from '@/components/AccessibilitySettings';

export default function Profile() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<any>(null);
  const [pending, setPending] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/users/me/progress'), api.get('/users/me/pending')])
      .then(([p, pe]) => {
        setProgress(p.data.data);
        setPending(pe.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !progress) return <Spinner label="Đang tải hồ sơ..." />;
  const nextLevel = progress.nextLevel;
  const xp = user?.totalXp ?? 0;
  const curMin = progress.currentLevel?.minXp ?? 0;
  // % tiến độ TRONG dải cấp hiện tại (xp - đáy cấp) / (đáy cấp kế - đáy cấp hiện tại).
  const pctToNext = nextLevel
    ? Math.max(0, Math.min(100, Math.round(((xp - curMin) / Math.max(1, nextLevel.minXp - curMin)) * 100)))
    : 100;

  return (
    <div className="flex flex-col gap-4">
      <Card className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-honey-100 dark:bg-slate-700"><User className="h-10 w-10 text-honey-700 dark:text-honey-300" /></div>
        <h1 className="mt-2 text-2xl font-extrabold">{user?.fullName}</h1>
        <p className="text-lg text-slate-500">{user?.commune?.name ?? 'Công dân số'}</p>
        <p className="mt-1 inline-block rounded-full bg-honey-500 px-4 py-1 text-lg font-bold text-white">{user?.level?.name}</p>
        {nextLevel && (
          <div className="mt-3 text-left">
            <p className="text-base text-slate-600 dark:text-slate-300">Còn {Math.max(0, nextLevel.minXp - xp)} điểm để lên {nextLevel.name}</p>
            <Progress value={pctToNext} className="mt-1" />
          </div>
        )}
      </Card>

      <div className="grid grid-cols-3 gap-3">
        <Stat icon={<Trophy className="h-6 w-6" />} value={user?.totalXp ?? 0} label="Điểm XP" />
        <Stat icon={<BookCheck className="h-6 w-6" />} value={`${progress.completedSkills}/${progress.totalSkills}`} label="Kỹ năng" />
        <Stat icon={<Flame className="h-6 w-6" />} value={user?.currentStreak ?? 0} label="Ngày liền" />
      </div>

      {progress.xpHistory?.length > 1 && (
        <Card>
          <h2 className="mb-2 text-lg font-bold">Tiến bộ điểm số</h2>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={progress.xpHistory}>
              <XAxis dataKey="date" hide />
              <YAxis hide />
              <Tooltip />
              <Line type="monotone" dataKey="xp" stroke="#f59e0b" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {pending.length > 0 && (
        <Card className="border-amber-300">
          <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-amber-700">
            <Clock className="h-6 w-6" /> Việc còn nợ ({pending.length})
          </h2>
          <div className="flex flex-col gap-2">
            {pending.map((t) => (
              <Link key={t.id} to={`/skill/${t.skillId}`} className="flex items-center justify-between rounded-2xl bg-amber-50 px-4 py-3 font-semibold text-amber-800">
                <span>Thực hành: {t.skill?.name}</span>
                <span className="text-honey-700">Làm ngay →</span>
              </Link>
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-3 gap-3">
        <Link to="/badges" className="flex flex-col items-center gap-1 rounded-2xl border border-slate-200 bg-white p-4 text-center font-bold shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <Award className="h-7 w-7 text-honey-600" /> {progress.badges} huy hiệu
        </Link>
        <Link to="/cong-trang" className="flex flex-col items-center gap-1 rounded-2xl border border-slate-200 bg-white p-4 text-center font-bold shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <Medal className="h-7 w-7 text-honey-600" /> Công trạng
        </Link>
        <Link to="/leaderboard" className="flex flex-col items-center gap-1 rounded-2xl border border-slate-200 bg-white p-4 text-center font-bold shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <Trophy className="h-7 w-7 text-honey-600" /> Xếp hạng
        </Link>
      </div>

      <h2 className="mt-2 text-lg font-bold text-slate-600 dark:text-slate-300">Cài đặt hỗ trợ</h2>
      <FontSizeControl />
      <SpeechRateControl />
      <HighContrastToggle />
    </div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: React.ReactNode; label: string }) {
  return (
    <Card className="flex flex-col items-center gap-1 p-3 text-center">
      <span className="text-honey-600">{icon}</span>
      <span className="text-xl font-extrabold">{value}</span>
      <span className="text-sm text-slate-500">{label}</span>
    </Card>
  );
}
