import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircleHeart, ShieldAlert, Trophy, Award, ArrowRight, Library as LibraryIcon, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { worldIcon } from '@/lib/icons';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { OngSo } from '@/components/OngSo';
import { Onboarding, hasOnboarded } from '@/components/Onboarding';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

interface Skill { id: number; name: string; icon?: string | null; xpReward: number }
interface World { id: number; code: string; name: string; icon: string | null; skillCount?: number }

/** Thời gian còn lại tới nửa đêm (lúc thử thách hôm nay được đổi mới). */
function timeToMidnight(): { h: number; m: number } {
  const now = new Date();
  const mid = new Date(now);
  mid.setHours(24, 0, 0, 0);
  const diff = Math.max(0, mid.getTime() - now.getTime());
  return { h: Math.floor(diff / 3_600_000), m: Math.floor((diff % 3_600_000) / 60_000) };
}

export default function Home() {
  const { user } = useAuth();
  const [recommend, setRecommend] = useState<Skill[]>([]);
  const [worlds, setWorlds] = useState<World[]>([]);
  const [loading, setLoading] = useState(true);

  const [daily, setDaily] = useState<Skill | null>(null);
  const [showOnboard, setShowOnboard] = useState(!hasOnboarded());
  const [remain, setRemain] = useState(timeToMidnight());

  useEffect(() => {
    const t = setInterval(() => setRemain(timeToMidnight()), 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    Promise.all([api.get('/ai/recommend'), api.get('/worlds'), api.get('/daily-challenge')])
      .then(([r, w, d]) => {
        setRecommend(r.data.data);
        setWorlds(w.data.data);
        setDaily(d.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Đang tải trang chủ..." />;
  // Ưu tiên thử thách hôm nay (cron đặt mỗi ngày), nếu không có thì dùng gợi ý cá nhân
  const challenge = daily ?? recommend[0];
  const isDaily = !!daily; // chỉ thử thách THẬT mới được thưởng x1.5

  return (
    <div className="flex flex-col gap-5">
      {showOnboard && <Onboarding onDone={() => setShowOnboard(false)} />}
      <OngSo message={`Xin chào ${user?.fullName ?? 'bạn'}! Hôm nay mình học gì nào?`} />

      {challenge && (
        <Card className="border-honey-200 bg-honey-500 text-white">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold uppercase opacity-90">Thử thách hôm nay</p>
            <span className="rounded-full bg-white/25 px-2 py-0.5 text-sm font-bold">⏳ Còn {remain.h} giờ {remain.m} phút</span>
          </div>
          <p className="mt-1 flex items-center gap-2 text-2xl font-extrabold">
            {challenge.icon ?? <BookOpen className="h-7 w-7" />} {challenge.name}
          </p>
          <p className="opacity-90">
            {isDaily
              ? `Hoàn thành nhận +${Math.round(challenge.xpReward * 1.5)} điểm (thưởng x1.5! 🎉)`
              : `Hoàn thành để nhận +${challenge.xpReward} điểm`}
          </p>
          <Button asChild variant="outline" size="lg" className="mt-3 w-full border-white bg-white text-honey-700">
            <Link to={`/skill/${challenge.id}`}>Học ngay <ArrowRight className="h-5 w-5" /></Link>
          </Button>
        </Card>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl font-bold">Hành trình khám phá</h2>
          <Link to="/journey" className="font-semibold text-honey-700">Xem tất cả</Link>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {worlds.map((w) => {
            const WIcon = worldIcon(w.code);
            return (
              <Link
                key={w.id}
                to={`/world/${w.code}`}
                className="flex min-w-28 flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-honey-100 text-honey-700 dark:bg-slate-700 dark:text-honey-200">
                  <WIcon className="h-6 w-6" />
                </span>
                <span className="text-sm font-bold leading-tight">{w.name}</span>
                <span className="text-sm text-slate-500">{w.skillCount} kỹ năng</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <QuickAction to="/ong-so" icon={<MessageCircleHeart className="h-8 w-8" />} label="Hỏi Ong Số" tone="bg-brand-50 text-brand-600" />
        <QuickAction to="/kiem-tra-lua-dao" icon={<ShieldAlert className="h-8 w-8" />} label="Kiểm tra lừa đảo" tone="bg-red-50 text-red-600" />
        <QuickAction to="/leaderboard" icon={<Trophy className="h-8 w-8" />} label="Bảng xếp hạng" tone="bg-honey-100 text-honey-700" />
        <QuickAction to="/badges" icon={<Award className="h-8 w-8" />} label="Huy hiệu của tôi" tone="bg-honey-100 text-honey-700" />
        <QuickAction to="/thu-vien" icon={<LibraryIcon className="h-8 w-8" />} label="Thư viện" tone="bg-brand-50 text-brand-600" />
      </div>
    </div>
  );
}

function QuickAction({ to, icon, label, tone }: { to: string; icon: React.ReactNode; label: string; tone: string }) {
  return (
    <Link to={to} className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <span className={cn('flex h-14 w-14 items-center justify-center rounded-xl', tone)}>{icon}</span>
      <span className="font-bold leading-tight">{label}</span>
    </Link>
  );
}
