import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { BadgeCard } from '@/components/BadgeCard';
import { Spinner } from '@/components/ui/spinner';

interface Badge { id: number; name: string; icon?: string | null; rarity?: string; description?: string | null }

export default function Badges() {
  const [earned, setEarned] = useState<Badge[]>([]);
  const [locked, setLocked] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/me/badges')
      .then((r) => {
        setEarned(r.data.data.earned);
        setLocked(r.data.data.locked);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Đang tải huy hiệu..." />;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold">Huy hiệu của tôi</h1>
      <p className="-mt-2 text-slate-500">Đã nhận {earned.length} / {earned.length + locked.length} huy hiệu</p>

      {earned.length > 0 ? (
        <>
          <h2 className="text-lg font-bold text-green-700">Đã đạt được 🎉</h2>
          <div className="grid grid-cols-3 gap-3">
            {earned.map((b) => <BadgeCard key={b.id} badge={b} earned />)}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-3xl bg-honey-50 p-6 text-center dark:bg-slate-800">
          <span className="text-5xl">🏅</span>
          <p className="text-lg font-semibold">Bạn chưa có huy hiệu nào.</p>
          <p className="text-slate-500">Hoàn thành kỹ năng để mở khóa huy hiệu đầu tiên!</p>
        </div>
      )}

      {locked.length > 0 && (
        <>
          <h2 className="mt-2 text-lg font-bold text-slate-500">Sắp mở khóa</h2>
          <div className="grid grid-cols-3 gap-3">
            {locked.map((b) => <BadgeCard key={b.id} badge={b} />)}
          </div>
        </>
      )}
    </div>
  );
}
