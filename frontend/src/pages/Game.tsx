import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Volume2, Check, X, Undo2 } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSpeech } from '@/hooks/useSpeech';
import { fireConfetti } from '@/components/ConfettiBurst';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

interface Question {
  id: number;
  type: string;
  prompt: string;
  options?: any;
  mediaUrl?: string | null;
  xp: number;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Game() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { speak } = useSpeech();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<{ correct: boolean } | null>(null);
  const [earned, setEarned] = useState(0);

  // Trạng thái cho từng loại
  const [selected, setSelected] = useState<number | null>(null);
  const [seq, setSeq] = useState<number[]>([]); // keo_tha: thứ tự đã chọn (theo orig index)
  const [pairs, setPairs] = useState<Record<number, number>>({}); // ghep_cap: leftIndex -> origRightIndex

  useEffect(() => {
    api.get(`/skills/${id}`).then((r) => setQuestions(r.data.data.questions)).finally(() => setLoading(false));
  }, [id]);

  const q = questions[idx];

  // Xáo trộn hiển thị (giữ orig index) — tính lại mỗi khi đổi câu
  const shuffledOrder = useMemo(
    () => (q?.type === 'keo_tha' ? shuffle((q.options as string[]).map((text, orig) => ({ text, orig }))) : []),
    [q?.id],
  );
  const shuffledRights = useMemo(
    () => (q?.type === 'ghep_cap' ? shuffle((q.options?.right as string[]).map((text, orig) => ({ text, orig }))) : []),
    [q?.id],
  );

  if (loading) return <Spinner label="Đang tải trò chơi..." />;
  if (!questions.length) {
    return (
      <div className="flex flex-col items-center gap-4 pt-10 text-center">
        <p className="text-xl">Kỹ năng này chưa có câu hỏi.</p>
        <Button onClick={() => navigate(`/skill/${id}`)}>Quay lại</Button>
      </div>
    );
  }

  const isLast = idx === questions.length - 1;

  const post = async (value: unknown) => {
    if (result) return;
    const { data } = await api.post(`/questions/${q.id}/answer`, { value });
    setResult(data.data);
    if (data.data.correct && data.data.xp?.awarded) setEarned((e) => e + data.data.xp.awarded);
  };

  const next = async () => {
    if (isLast) {
      await api.post(`/skills/${id}/step`, { step: 'understand' }).catch(() => undefined);
      refreshUser();
      if (earned > 0) fireConfetti();
      navigate(`/skill/${id}`);
      return;
    }
    setIdx((i) => i + 1);
    setSelected(null);
    setResult(null);
    setSeq([]);
    setPairs({});
  };

  return (
    <div className="flex min-h-[70vh] flex-col gap-5">
      <div className="flex items-center justify-between text-slate-500">
        <span className="font-bold">Câu {idx + 1}/{questions.length}</span>
        <span className="font-bold text-honey-600">+{earned} điểm</span>
      </div>
      <div className="h-2 w-full rounded-full bg-honey-100">
        <div className="h-full rounded-full bg-honey-500 transition-all" style={{ width: `${((idx + (result ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-slate-800">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-2xl font-bold leading-snug">{q.prompt}</h2>
          <button onClick={() => speak(q.prompt)} aria-label="Đọc to" className="shrink-0 rounded-full bg-honey-100 p-2 text-honey-600 dark:bg-slate-700">
            <Volume2 className="h-5 w-5" />
          </button>
        </div>
        {q.mediaUrl && (
          <img src={q.mediaUrl} alt="Hình minh hoạ" className="mx-auto mt-4 h-40 w-40 rounded-2xl border border-honey-200 bg-white object-contain p-2" />
        )}
      </div>

      {/* ----- Đúng/Sai & Đoán hình ----- */}
      {(q.type === 'dung_sai' || q.type === 'doan_hinh' || q.type === 'kham_pha') && (
        <SingleChoice
          options={(q.options as string[]) ?? (q.type === 'kham_pha' ? ['Tôi đã làm rồi'] : ['Đúng', 'Sai'])}
          selected={selected}
          result={result}
          onPick={(i) => {
            setSelected(i);
            post(q.type === 'kham_pha' ? true : i);
          }}
        />
      )}

      {/* ----- Kéo thả (sắp thứ tự) ----- */}
      {q.type === 'keo_tha' && (
        <Ordering
          shuffled={shuffledOrder}
          seq={seq}
          locked={!!result}
          onTap={(orig) => setSeq((s) => (s.includes(orig) ? s : [...s, orig]))}
          onUndo={() => setSeq((s) => s.slice(0, -1))}
          onSubmit={() => post(seq)}
          total={(q.options as string[]).length}
        />
      )}

      {/* ----- Ghép cặp ----- */}
      {q.type === 'ghep_cap' && (
        <Matching
          lefts={q.options.left as string[]}
          rights={shuffledRights}
          pairs={pairs}
          locked={!!result}
          onPick={(li, orig) => setPairs((p) => ({ ...p, [li]: orig }))}
          onSubmit={() => post((q.options.left as string[]).map((_, i) => pairs[i]))}
        />
      )}

      {result && (
        <div className="mt-auto flex flex-col gap-3">
          <p className={cn('text-center text-xl font-bold', result.correct ? 'text-green-600' : 'text-amber-600')}>
            {result.correct ? '🎉 Chính xác!' : 'Gần đúng rồi, cùng xem lại nhé!'}
          </p>
          <Button size="xl" onClick={next}>{isLast ? 'Hoàn thành' : 'Câu tiếp theo →'}</Button>
        </div>
      )}
    </div>
  );
}

function SingleChoice({
  options, selected, result, onPick,
}: { options: string[]; selected: number | null; result: { correct: boolean } | null; onPick: (i: number) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {options.map((opt, i) => {
        const picked = selected === i;
        const showState = result && picked;
        return (
          <button
            key={i}
            data-testid="opt"
            disabled={!!result}
            onClick={() => onPick(i)}
            className={cn(
              'flex items-center justify-between rounded-2xl border-2 bg-white px-5 py-5 text-left text-xl font-semibold shadow-sm transition dark:bg-slate-800 border-honey-200 dark:border-slate-600',
              showState && result.correct && 'border-green-500 bg-green-50 dark:bg-green-900/30',
              showState && !result.correct && 'border-red-500 bg-red-50 dark:bg-red-900/30',
            )}
          >
            <span>{opt}</span>
            {showState && (result.correct ? <Check className="h-6 w-6 text-green-600" /> : <X className="h-6 w-6 text-red-600" />)}
          </button>
        );
      })}
    </div>
  );
}

function Ordering({
  shuffled, seq, locked, total, onTap, onUndo, onSubmit,
}: {
  shuffled: { text: string; orig: number }[];
  seq: number[]; locked: boolean; total: number;
  onTap: (orig: number) => void; onUndo: () => void; onSubmit: () => void;
}) {
  const textOf = (orig: number) => shuffled.find((s) => s.orig === orig)?.text ?? '';
  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl border-2 border-dashed border-honey-300 p-3">
        <p className="mb-2 text-sm font-semibold text-slate-500">Thứ tự bạn chọn:</p>
        {seq.length === 0 ? (
          <p className="text-slate-400">Bấm các bước bên dưới theo đúng thứ tự</p>
        ) : (
          <ol className="space-y-1">
            {seq.map((orig, i) => (
              <li key={orig} className="rounded-xl bg-honey-100 px-3 py-2 font-semibold dark:bg-slate-700">{i + 1}. {textOf(orig)}</li>
            ))}
          </ol>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {shuffled.filter((s) => !seq.includes(s.orig)).map((s) => (
          <button key={s.orig} disabled={locked} onClick={() => onTap(s.orig)} className="rounded-xl border-2 border-honey-300 bg-white px-4 py-3 text-lg font-medium dark:bg-slate-800">
            {s.text}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" size="md" onClick={onUndo} disabled={locked || !seq.length}><Undo2 className="h-5 w-5" /> Hoàn tác</Button>
        <Button size="lg" className="flex-1" disabled={locked || seq.length !== total} onClick={onSubmit}>Kiểm tra</Button>
      </div>
    </div>
  );
}

function Matching({
  lefts, rights, pairs, locked, onPick, onSubmit,
}: {
  lefts: string[]; rights: { text: string; orig: number }[];
  pairs: Record<number, number>; locked: boolean;
  onPick: (li: number, orig: number) => void; onSubmit: () => void;
}) {
  const allPicked = lefts.every((_, i) => pairs[i] !== undefined);
  return (
    <div className="flex flex-col gap-3">
      {lefts.map((l, li) => (
        <div key={li} className="flex items-center gap-3 rounded-2xl border-2 border-honey-200 bg-white p-3 dark:bg-slate-800 dark:border-slate-600">
          <span className="w-24 shrink-0 font-bold">{l}</span>
          <select
            disabled={locked}
            value={pairs[li] ?? ''}
            onChange={(e) => onPick(li, Number(e.target.value))}
            className="flex-1 rounded-xl border-2 border-honey-200 bg-honey-50 px-3 py-3 text-lg dark:bg-slate-700 dark:border-slate-600"
          >
            <option value="">— Chọn —</option>
            {rights.map((r) => <option key={r.orig} value={r.orig}>{r.text}</option>)}
          </select>
        </div>
      ))}
      <Button size="lg" disabled={locked || !allPicked} onClick={onSubmit}>Kiểm tra</Button>
    </div>
  );
}
