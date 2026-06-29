import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSpeech } from '@/hooks/useSpeech';
import { fireConfetti } from '@/components/ConfettiBurst';
import { SpeakButton } from '@/components/SpeakButton';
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
  answered?: boolean; // đã trả lời đúng trước đó (ôn tập)
  explanation?: string | null; // giải thích (chỉ có khi ôn tập)
}
interface AnswerResult { correct: boolean; correctAnswer: unknown; explanation?: string | null }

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
  const { toggleSpeak, speak, speakingId } = useSpeech();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [reviewMode, setReviewMode] = useState(false); // kỹ năng đã hoàn thành → đang ôn tập
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [earned, setEarned] = useState(0);

  // Trạng thái cho từng loại
  const [selected, setSelected] = useState<number | null>(null);
  const [seq, setSeq] = useState<number[]>([]); // keo_tha: thứ tự đã chọn (theo orig index)
  const [pairs, setPairs] = useState<Record<number, number>>({}); // ghep_cap: leftIndex -> origRightIndex
  const [multi, setMulti] = useState<number[]>([]); // chon_nhieu: các đáp án đã chọn

  useEffect(() => {
    api
      .get(`/skills/${id}`)
      .then((r) => {
        setQuestions(r.data.data.questions);
        setReviewMode(!!r.data.data.progress?.understandCompleted);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const q = questions[idx];

  // "Nghe & chọn": Ong Số tự đọc to tình huống khi mở câu (hợp người mắt kém).
  useEffect(() => {
    if (q?.type === 'nghe_chon') speak(q.prompt, 'prompt');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q?.id]);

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
      await api.post(`/skills/${id}/step`, { step: 'understand' }).catch((e) => console.error('[game] complete step failed', e));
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
    setMulti([]);
  };

  return (
    <div className="flex min-h-[70vh] flex-col gap-5">
      <div className="flex items-center justify-between text-slate-500">
        <span className="font-bold">Câu {idx + 1}/{questions.length}</span>
        <span className="font-bold text-honey-700">+{earned} điểm</span>
      </div>
      <div className="h-2 w-full rounded-full bg-honey-100">
        <div className="h-full rounded-full bg-honey-500 transition-all" style={{ width: `${((idx + (result ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      {reviewMode && (
        <div className="rounded-xl border border-honey-200 bg-honey-50 px-4 py-2 text-center font-semibold text-honey-800 dark:border-slate-700 dark:bg-slate-800 dark:text-honey-200">
          Bạn đã hoàn thành kỹ năng này — đang ôn tập. Điểm đã được tính trước đó.
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-2xl font-bold leading-snug">{q.prompt}</h2>
          <SpeakButton active={speakingId === 'prompt'} onToggle={() => toggleSpeak(q.prompt, 'prompt')} />
        </div>
        {q.answered && (
          <p className="mt-2 text-base font-semibold text-green-600">✓ Bạn đã trả lời đúng câu này trước đó</p>
        )}
        {q.answered && q.explanation && (
          <p className="mt-2 rounded-xl bg-blue-50 px-3 py-2 text-base text-slate-700 dark:bg-slate-700/50 dark:text-slate-200">
            💡 {q.explanation}
          </p>
        )}
        {q.mediaUrl && (
          <img src={q.mediaUrl} alt="Hình minh hoạ cho câu hỏi" className="mx-auto mt-4 h-40 w-40 rounded-2xl border border-slate-200 bg-white object-contain p-2" />
        )}
      </div>

      {/* ----- Đúng/Sai & Đoán hình & Nghe-chọn ----- */}
      {(q.type === 'dung_sai' || q.type === 'doan_hinh' || q.type === 'kham_pha' || q.type === 'nghe_chon') && (
        <SingleChoice
          options={(q.options as string[]) ?? (q.type === 'kham_pha' ? ['Tôi đã làm rồi'] : ['Đúng', 'Sai'])}
          selected={selected}
          result={result}
          speakingId={speakingId}
          onSpeakOption={(i, text) => toggleSpeak(text, `opt-${i}`)}
          onPick={(i) => {
            setSelected(i);
            post(q.type === 'kham_pha' ? true : i);
          }}
        />
      )}

      {/* ----- Chọn nhiều đáp án ----- */}
      {q.type === 'chon_nhieu' && (
        <MultiChoice
          options={q.options as string[]}
          selected={multi}
          result={result}
          onToggle={(i) => setMulti((m) => (m.includes(i) ? m.filter((x) => x !== i) : [...m, i]))}
          onSubmit={() => post([...multi].sort((a, b) => a - b))}
        />
      )}

      {/* ----- Kéo thả (sắp thứ tự) ----- */}
      {q.type === 'keo_tha' && (
        <Ordering
          shuffled={shuffledOrder}
          seq={seq}
          result={result}
          onTap={(orig) => setSeq((s) => (s.includes(orig) ? s : [...s, orig]))}
          onUndo={() => setSeq((s) => s.slice(0, -1))}
          onSubmit={() => post(seq)}
          total={(q.options as string[]).length}
        />
      )}

      {/* ----- Ghép cặp (chạm để nối) ----- */}
      {q.type === 'ghep_cap' && (
        <Matching
          lefts={q.options.left as string[]}
          rights={shuffledRights}
          pairs={pairs}
          result={result}
          onPick={(li, orig) => setPairs((p) => ({ ...p, [li]: orig }))}
          onSubmit={() => post((q.options.left as string[]).map((_, i) => pairs[i]))}
        />
      )}

      {result && (
        <div className="sticky bottom-20 z-20 mt-auto flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
          <p className={cn('text-center text-xl font-bold', result.correct ? 'text-green-600' : 'text-amber-600')}>
            {result.correct ? '🎉 Chính xác!' : 'Chưa đúng — đáp án đúng đã được tô xanh ở trên.'}
          </p>
          {result.explanation && (
            <p className="rounded-xl bg-blue-50 px-3 py-2 text-base text-slate-700 dark:bg-slate-700/50 dark:text-slate-200">
              💡 {result.explanation}
            </p>
          )}
          <Button size="xl" onClick={next}>{isLast ? 'Hoàn thành' : 'Câu tiếp theo →'}</Button>
        </div>
      )}
    </div>
  );
}

function SingleChoice({
  options, selected, result, speakingId, onPick, onSpeakOption,
}: {
  options: string[]; selected: number | null; result: AnswerResult | null;
  speakingId: string | null;
  onPick: (i: number) => void; onSpeakOption: (i: number, text: string) => void;
}) {
  const correctIdx = result ? Number(result.correctAnswer) : null;
  return (
    <div className="flex flex-col gap-3">
      {options.map((opt, i) => {
        const isCorrect = result && correctIdx === i; // đáp án đúng
        const isWrongPick = result && selected === i && !result.correct; // chọn sai
        return (
          <div
            key={i}
            data-testid="opt"
            role="button"
            tabIndex={result ? -1 : 0}
            onClick={() => !result && onPick(i)}
            onKeyDown={(e) => !result && e.key === 'Enter' && onPick(i)}
            className={cn(
              'flex items-center justify-between gap-2 rounded-2xl border-2 bg-white px-5 py-5 text-left text-xl font-semibold shadow-sm transition dark:bg-slate-800 border-slate-200 dark:border-slate-600',
              !result && 'cursor-pointer',
              isCorrect && 'border-green-500 bg-green-50 dark:bg-green-900/30',
              isWrongPick && 'border-red-500 bg-red-50 dark:bg-red-900/30',
            )}
          >
            <span>{opt}</span>
            <span className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
              {isCorrect && <Check className="h-6 w-6 text-green-600" />}
              {isWrongPick && <X className="h-6 w-6 text-red-600" />}
              <SpeakButton
                active={speakingId === `opt-${i}`}
                onToggle={() => onSpeakOption(i, opt)}
                className="h-10 w-10 bg-transparent shadow-none"
              />
            </span>
          </div>
        );
      })}
    </div>
  );
}

function MultiChoice({
  options, selected, result, onToggle, onSubmit,
}: {
  options: string[]; selected: number[]; result: AnswerResult | null;
  onToggle: (i: number) => void; onSubmit: () => void;
}) {
  const locked = !!result;
  const correct = result && Array.isArray(result.correctAnswer) ? (result.correctAnswer as number[]) : null;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-base font-semibold text-slate-500">Chọn tất cả đáp án đúng, rồi bấm Kiểm tra.</p>
      {options.map((opt, i) => {
        const picked = selected.includes(i);
        const isCorrect = locked && correct?.includes(i);
        const isWrongPick = locked && picked && !correct?.includes(i);
        return (
          <button
            key={i}
            type="button"
            data-testid="opt"
            disabled={locked}
            onClick={() => onToggle(i)}
            className={cn(
              'flex items-center justify-between gap-3 rounded-2xl border-2 bg-white px-5 py-5 text-left text-xl font-semibold shadow-sm transition dark:bg-slate-800',
              picked ? 'border-honey-500 ring-2 ring-honey-200' : 'border-slate-200 dark:border-slate-600',
              isCorrect && 'border-green-500 bg-green-50 dark:bg-green-900/30',
              isWrongPick && 'border-red-500 bg-red-50 dark:bg-red-900/30',
            )}
          >
            <span>{opt}</span>
            <span className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2',
              picked ? 'border-honey-500 bg-honey-500 text-white' : 'border-slate-300',
              isCorrect && 'border-green-600 bg-green-600',
            )}>
              {(picked || isCorrect) && <Check className="h-5 w-5" />}
              {isWrongPick && <X className="h-5 w-5 text-red-600" />}
            </span>
          </button>
        );
      })}
      {!locked && (
        <Button size="lg" disabled={!selected.length} onClick={onSubmit}>Kiểm tra</Button>
      )}
    </div>
  );
}

function Ordering({
  shuffled, seq, result, total, onTap, onUndo, onSubmit,
}: {
  shuffled: { text: string; orig: number }[];
  seq: number[]; result: AnswerResult | null; total: number;
  onTap: (orig: number) => void; onUndo: () => void; onSubmit: () => void;
}) {
  const locked = !!result;
  const textOf = (orig: number) => shuffled.find((s) => s.orig === orig)?.text ?? '';
  const correctSeq = (result && Array.isArray(result.correctAnswer) ? (result.correctAnswer as number[]) : null);
  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 p-3">
        <p className="mb-2 text-base font-semibold text-slate-500">Thứ tự bạn chọn:</p>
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
      {!locked && (
        <>
          <div className="flex flex-wrap gap-2">
            {shuffled.filter((s) => !seq.includes(s.orig)).map((s) => (
              <button key={s.orig} onClick={() => onTap(s.orig)} className="rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-lg font-medium dark:bg-slate-800">
                {s.text}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="md" onClick={onUndo} disabled={!seq.length}>Hoàn tác</Button>
            <Button size="lg" className="flex-1" disabled={seq.length !== total} onClick={onSubmit}>Kiểm tra</Button>
          </div>
        </>
      )}
      {locked && !result?.correct && correctSeq && (
        <div className="rounded-2xl border-2 border-green-300 bg-green-50 p-3 dark:bg-green-900/30">
          <p className="mb-1 font-bold text-green-700 dark:text-green-300">Thứ tự đúng:</p>
          <ol className="space-y-1">
            {correctSeq.map((orig, i) => (
              <li key={orig} className="font-semibold text-green-800 dark:text-green-200">{i + 1}. {textOf(orig)}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function Matching({
  lefts, rights, pairs, result, onPick, onSubmit,
}: {
  lefts: string[]; rights: { text: string; orig: number }[];
  pairs: Record<number, number>; result: AnswerResult | null;
  onPick: (li: number, orig: number) => void; onSubmit: () => void;
}) {
  const locked = !!result;
  const [activeLeft, setActiveLeft] = useState<number | null>(null);
  const allPicked = lefts.every((_, i) => pairs[i] !== undefined);
  const correct = (result && Array.isArray(result.correctAnswer) ? (result.correctAnswer as number[]) : null);
  const textOfRight = (orig?: number) => (orig === undefined ? '' : rights.find((r) => r.orig === orig)?.text ?? '');
  // các right đã được dùng (để mờ đi)
  const used = new Set(Object.values(pairs));

  return (
    <div className="flex flex-col gap-3">
      <p className="text-base font-semibold text-slate-500">Bấm 1 ô bên trái, rồi bấm ô bên phải để nối.</p>
      {lefts.map((l, li) => {
        const ok = locked && correct && pairs[li] === correct[li];
        const wrong = locked && correct && pairs[li] !== correct[li];
        return (
          <div
            key={li}
            className={cn(
              'flex items-center gap-2 rounded-2xl border-2 bg-white p-3 dark:bg-slate-800',
              activeLeft === li ? 'border-brand-500 ring-2 ring-brand-200' : 'border-slate-200 dark:border-slate-600',
              ok && 'border-green-500 bg-green-50 dark:bg-green-900/30',
              wrong && 'border-red-500 bg-red-50 dark:bg-red-900/30',
            )}
          >
            <button
              type="button"
              data-testid="match-left"
              disabled={locked}
              onClick={() => setActiveLeft(li)}
              className="w-28 shrink-0 text-left font-bold"
            >
              {l}
            </button>
            <span className="text-slate-400">→</span>
            <span className="flex-1 rounded-xl bg-honey-50 px-3 py-2 text-lg dark:bg-slate-700">
              {pairs[li] !== undefined ? textOfRight(pairs[li]) : <span className="text-slate-400">— chọn —</span>}
            </span>
            {ok && <Check className="h-6 w-6 shrink-0 text-green-600" />}
            {wrong && <span className="shrink-0 text-sm font-semibold text-green-700 dark:text-green-300">đúng: {textOfRight(correct![li])}</span>}
          </div>
        );
      })}

      {!locked && (
        <>
          <div className="flex flex-wrap gap-2">
            {rights.map((r) => (
              <button
                key={r.orig}
                data-testid="match-right"
                disabled={activeLeft === null}
                onClick={() => {
                  if (activeLeft === null) return;
                  onPick(activeLeft, r.orig);
                  setActiveLeft(null);
                }}
                className={cn(
                  'rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-lg font-medium dark:bg-slate-800',
                  used.has(r.orig) && 'opacity-40',
                  activeLeft === null && 'opacity-60',
                )}
              >
                {r.text}
              </button>
            ))}
          </div>
          <Button size="lg" disabled={!allPicked} onClick={onSubmit}>Kiểm tra</Button>
        </>
      )}
    </div>
  );
}
