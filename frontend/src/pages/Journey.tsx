import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import { Spinner } from '@/components/ui/spinner';
import { worldIcon } from '@/lib/icons';

interface World { id: number; code: string; name: string; icon: string | null; skillCount?: number }

export default function Journey() {
  const [worlds, setWorlds] = useState<World[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/worlds').then((r) => setWorlds(r.data.data)).finally(() => setLoading(false));
  }, []);
  if (loading) return <Spinner label="Đang tải hành trình..." />;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold">Hành trình khám phá</h1>
      <p className="-mt-2 text-slate-500">Chọn một thế giới để bắt đầu học kỹ năng số</p>
      {worlds.map((w) => {
        const WIcon = worldIcon(w.code);
        return (
          <Link
            key={w.id}
            to={`/world/${w.code}`}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-slate-800"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-honey-100 text-honey-700 dark:bg-slate-700 dark:text-honey-200">
              <WIcon className="h-7 w-7" />
            </span>
            <div className="flex-1">
              <p className="text-xl font-bold">{w.name}</p>
              <p className="text-slate-400">{w.skillCount} kỹ năng</p>
            </div>
            <ChevronRight className="h-7 w-7 text-slate-400" />
          </Link>
        );
      })}
    </div>
  );
}
