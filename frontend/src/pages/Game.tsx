import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Volume2, Check, X } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSpeech } from '@/hooks/useSpeech';
import { fireConfetti } from '@/components/ConfettiBurst';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

interface Question { id: number; type: string; prompt: string; options?: string[] | null; xp: number }

export default function Game() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { speak } = useSpeech();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<{ correct: boolean; correctAnswer: number } | null>(null);
  const [earned, setEarned] = useState(0);

  useEffect(() => {
    api.get(`/skills/${id}`).then((r) => setQuestions(r.data.data.questions)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner label="Đang tải trò chơi..." />;
  if (!questions.length) {
    return (
      <div className="flex flex-col items-center gap-4 pt-10 text-center">
        <p className="text-xl">Kỹ năng này chưa có câu hỏi.</p>
        <Button onClick={() => navigate(`/skill/${id}`)}>Quay lại</Button>
      </div>
    );
  }

  const q = questions[idx];
  const options: string[] = (q.options as string[]) ?? (q.type === 'kham_pha' ? ['Tôi đã làm rồi'] : ['Đúng', 'Sai']);
  const isLast = idx === questions.length - 1;

  const answer = async (i: number) => {
    if (result) return;
    setSelected(i);
    const { data } = await api.post(`/questions/${q.id}/answer`, { value: q.type === 'kham_pha' ? true : i });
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
      </div>

      <div className="flex flex-col gap-3">
        {options.map((opt, i) => {
          const isCorrect = result && i === result.correctAnswer;
          const isWrongPick = result && i === selected && !result.correct;
          return (
            <button
              key={i}
              disabled={!!result}
              onClick={() => answer(i)}
              className={cn(
                'flex items-center justify-between rounded-2xl border-2 bg-white px-5 py-5 text-left text-xl font-semibold shadow-sm transition dark:bg-slate-800',
                'border-honey-200 dark:border-slate-600',
                isCorrect && 'border-green-500 bg-green-50 dark:bg-green-900/30',
                isWrongPick && 'border-red-500 bg-red-50 dark:bg-red-900/30',
              )}
            >
              <span>{opt}</span>
              {isCorrect && <Check className="h-6 w-6 text-green-600" />}
              {isWrongPick && <X className="h-6 w-6 text-red-600" />}
            </button>
          );
        })}
      </div>

      {result && (
        <div className="mt-auto flex flex-col gap-3">
          <p className={cn('text-center text-xl font-bold', result.correct ? 'text-green-600' : 'text-amber-600')}>
            {result.correct ? '🎉 Chính xác!' : 'Gần đúng rồi, cùng xem đáp án nhé!'}
          </p>
          <Button size="xl" onClick={next}>{isLast ? 'Hoàn thành' : 'Câu tiếp theo →'}</Button>
        </div>
      )}
    </div>
  );
}
