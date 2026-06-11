import { useCallback, useEffect, useState } from 'react';
import api from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';

interface Entry {
  rank: number; id: number; fullName: string; commune: string | null; level: string | null;
  totalXp: number; currentStreak: number; isMe: boolean;
}

const medal = (rank: number) => (rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}`);

export default function Leaderboard() {
  const [scope, setScope] = useState<'global' | 'commune'>('global');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    api.get(`/leaderboard?scope=${scope}`).then((r) => setEntries(r.data.data.entries)).finally(() => setLoading(false));
  }, [scope]);

  useEffect(() => { load(); }, [load]);

  // Realtime: cập nhật khi có thay đổi điểm
  useEffect(() => {
    const socket = getSocket();
    const onChange = () => load();
    socket.on('leaderboard:changed', onChange);
    socket.emit('watch:leaderboard', scope);
    return () => { socket.off('leaderboard:changed', onChange); };
  }, [scope, load]);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold">🏆 Bảng xếp hạng</h1>

      <div className="flex rounded-2xl bg-honey-100 p-1 dark:bg-slate-800">
        {(['global', 'commune'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setScope(s)}
            className={cn('flex-1 rounded-xl py-2 text-lg font-bold transition', scope === s ? 'bg-white text-honey-700 shadow dark:bg-slate-700' : 'text-slate-500')}
          >
            {s === 'global' ? 'Toàn quốc' : 'Theo xã'}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="flex flex-col gap-2">
          {entries.length === 0 && <p className="text-center text-slate-500">Chưa có dữ liệu xếp hạng.</p>}
          {entries.map((e) => (
            <div
              key={e.id}
              className={cn(
                'flex items-center gap-3 rounded-2xl border bg-white px-4 py-3 dark:bg-slate-800',
                e.isMe ? 'border-honey-500 ring-2 ring-honey-300' : 'border-honey-100 dark:border-slate-700',
              )}
            >
              <span className="w-8 text-center text-xl font-bold">{medal(e.rank)}</span>
              <div className="flex-1">
                <p className="text-lg font-bold">{e.fullName}{e.isMe && ' (Bạn)'}</p>
                <p className="text-sm text-slate-400">{e.commune ?? e.level ?? ''}</p>
              </div>
              <span className="font-extrabold text-honey-700">{e.totalXp}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
