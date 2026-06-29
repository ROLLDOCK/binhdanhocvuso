import { useEffect, useMemo, useState } from 'react';
import { Search, Volume2, Library as LibIcon } from 'lucide-react';
import api from '@/lib/api';
import { useSpeech } from '@/hooks/useSpeech';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import type { MediaAssetDTO } from '@shared/schema';

const CATEGORY_LABELS: Record<string, string> = {
  an_toan: 'An toàn',
  ngan_hang: 'Ngân hàng',
  thanh_toan: 'Thanh toán',
  cong_nghe: 'Công nghệ',
  cong_dan_so: 'Công dân số',
  dich_vu_cong: 'Dịch vụ công',
  ai: 'AI',
  dak_lak: 'Đắk Lắk',
  thuong_hieu: 'Thương hiệu',
};
const catLabel = (c: string | null) => (c ? CATEGORY_LABELS[c] ?? c : 'Khác');

export default function Library() {
  const { toggleSpeak, speakingId } = useSpeech();
  const [items, setItems] = useState<MediaAssetDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState<string>('');
  const [q, setQ] = useState('');

  useEffect(() => {
    api.get('/media').then((r) => setItems(r.data.data)).finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(items.map((i) => i.category).filter(Boolean))) as string[],
    [items],
  );

  const filtered = items.filter(
    (i) =>
      (!cat || i.category === cat) &&
      (!q.trim() || i.title.toLowerCase().includes(q.trim().toLowerCase())),
  );

  if (loading) return <Spinner label="Đang tải thư viện..." />;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold"><LibIcon className="h-7 w-7 text-honey-600" /> Thư viện</h1>
        <p className="text-slate-500">Hình ảnh, biểu tượng minh hoạ kỹ năng số. Bấm nút Nghe để đọc tên.</p>
      </div>

      {/* Tìm kiếm */}
      <div className="flex items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 py-3 dark:border-slate-600 dark:bg-slate-800">
        <Search className="h-5 w-5 shrink-0 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm trong thư viện..."
          className="w-full bg-transparent text-lg outline-none"
        />
      </div>

      {/* Lọc theo chủ đề */}
      <div className="flex flex-wrap gap-2">
        <Chip active={!cat} onClick={() => setCat('')}>Tất cả</Chip>
        {categories.map((c) => (
          <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{catLabel(c)}</Chip>
        ))}
      </div>

      {/* Lưới media */}
      {filtered.length === 0 ? (
        <p className="py-10 text-center text-lg text-slate-400">Không tìm thấy mục nào.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {filtered.map((m) => (
            <div key={m.id} className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800">
              {m.type === 'video' ? (
                <a href={m.url} target="_blank" rel="noreferrer" className="relative">
                  <img src={m.thumbUrl ?? m.url} alt={m.alt ?? m.title} className="h-24 w-24 rounded-2xl object-cover" />
                  <span className="absolute inset-0 flex items-center justify-center text-3xl">▶️</span>
                </a>
              ) : (
                <img src={m.url} alt={m.alt ?? m.title} className="h-24 w-24 rounded-2xl object-contain" loading="lazy" />
              )}
              <p className="text-sm font-bold leading-tight">{m.title}</p>
              <button
                onClick={() => toggleSpeak(m.title, `m-${m.id}`)}
                aria-label={`Nghe: ${m.title}`}
                className={cn(
                  'flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold',
                  speakingId === `m-${m.id}` ? 'bg-honey-500 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200',
                )}
              >
                <Volume2 className="h-4 w-4" /> Nghe
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="pb-4 text-center text-xs text-slate-400">{filtered.length} mục</p>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'rounded-full px-4 py-2 text-base font-semibold',
        active ? 'bg-honey-500 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200',
      )}
    >
      {children}
    </button>
  );
}
