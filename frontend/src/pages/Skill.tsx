import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Camera, CheckCircle2, Clock, ArrowRight, Home as HomeIcon, Gamepad2, RotateCcw, Lightbulb } from 'lucide-react';
import { skillIcon } from '@/lib/icons';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSpeech } from '@/hooks/useSpeech';
import { fireConfetti } from '@/components/ConfettiBurst';
import { SpeakButton } from '@/components/SpeakButton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';

interface Lesson { id: number; step: string; title: string; content: string }
interface NextSkill { id: number; name: string; icon?: string | null }
interface SkillDetail {
  id: number; name: string; icon?: string | null; category?: string | null; xpReward: number;
  world: { name: string };
  lessons: Lesson[];
  questions: { id: number }[];
  tips?: string[] | null;
  progress: { recognizeCompleted: boolean; understandCompleted: boolean; practiceCompleted: boolean; progressPercent: number } | null;
}

const STEP_LABEL: Record<string, string> = { recognize: '1. Nhận diện', understand: '2. Hiểu', practice: '3. Thực hành' };

export default function Skill() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { toggleSpeak, speakingId } = useSpeech();
  const [skill, setSkill] = useState<SkillDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [practiceResult, setPracticeResult] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [nextSkill, setNextSkill] = useState<NextSkill | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    api.get(`/skills/${id}`).then((r) => setSkill(r.data.data)).finally(() => setLoading(false));
  }, [id]);
  useEffect(() => { load(); }, [load]);

  // Gợi ý kỹ năng tiếp theo (cho CTA khi hoàn thành) — bỏ qua chính kỹ năng đang học.
  useEffect(() => {
    api
      .get('/ai/recommend')
      .then((r) => setNextSkill((r.data.data as NextSkill[]).find((s) => s.id !== Number(id)) ?? null))
      .catch(() => undefined);
  }, [id]);

  if (loading || !skill) return <Spinner label="Đang mở bài học..." />;
  const p = skill.progress;
  const lessonsByStep = (s: string) => skill.lessons.filter((l) => l.step === s);

  const markStep = async (step: 'recognize' | 'understand') => {
    await api.post(`/skills/${skill.id}/step`, { step });
    load();
    refreshUser();
  };

  const owe = async () => {
    await api.post(`/skills/${skill.id}/owe`);
    load();
    navigate('/profile');
  };

  const onPickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setPracticeResult(null);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post(`/skills/${skill.id}/practice`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setPracticeResult(data.data);
      if (data.data.passed) {
        fireConfetti();
        load();
        refreshUser();
      }
    } catch (err: any) {
      setPracticeResult({ error: err?.response?.data?.message ?? 'Không gửi được ảnh' });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 font-semibold text-honey-700">
        <ArrowLeft className="h-5 w-5" /> Quay lại
      </button>

      <div>
        <p className="text-slate-400">{skill.world.name}</p>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          {(() => { const I = skillIcon(skill.category); return <I className="h-7 w-7 text-honey-700" />; })()} {skill.name}
        </h1>
        <Progress value={p?.progressPercent ?? 0} className="mt-2" />
      </div>

      {/* Mẹo nhanh */}
      {Array.isArray(skill.tips) && skill.tips.length > 0 && (
        <Card className="border-honey-200 bg-honey-50 dark:bg-slate-800">
          <div className="mb-1 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-honey-600" />
            <h2 className="text-lg font-bold">Mẹo nhanh</h2>
          </div>
          <ul className="ml-1 flex flex-col gap-1">
            {skill.tips.map((t, i) => (
              <li key={i} className="flex gap-2 text-base leading-relaxed">
                <span className="text-honey-600">•</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Bước 1: Nhận diện */}
      <StepCard label={STEP_LABEL.recognize} done={!!p?.recognizeCompleted}>
        {lessonsByStep('recognize').map((l) => (
          <LessonBlock key={l.id} lesson={l} speakingId={speakingId} onToggleSpeak={toggleSpeak} />
        ))}
        {!p?.recognizeCompleted && (
          <Button size="lg" className="w-full" onClick={() => markStep('recognize')}>Đã hiểu, tiếp tục →</Button>
        )}
      </StepCard>

      {/* Bước 2: Hiểu + trả lời câu hỏi */}
      <StepCard label={STEP_LABEL.understand} done={!!p?.understandCompleted}>
        {lessonsByStep('understand').map((l) => (
          <LessonBlock key={l.id} lesson={l} speakingId={speakingId} onToggleSpeak={toggleSpeak} />
        ))}
        {skill.questions.length > 0 ? (
          p?.understandCompleted ? (
            <Button variant="outline" size="lg" className="w-full" onClick={() => navigate(`/skill/${skill.id}/game`)}>
              <RotateCcw className="h-5 w-5" /> Ôn tập {skill.questions.length} câu hỏi
            </Button>
          ) : (
            <Button variant="brand" size="lg" className="w-full" onClick={() => navigate(`/skill/${skill.id}/game`)}>
              <Gamepad2 className="h-6 w-6" /> Trả lời {skill.questions.length} câu hỏi
            </Button>
          )
        ) : (
          !p?.understandCompleted && (
            <Button size="lg" className="w-full" onClick={() => markStep('understand')}>Đã hiểu →</Button>
          )
        )}
      </StepCard>

      {/* Bước 3: Thực hành */}
      <StepCard label={STEP_LABEL.practice} done={!!p?.practiceCompleted}>
        {lessonsByStep('practice').map((l) => (
          <LessonBlock key={l.id} lesson={l} speakingId={speakingId} onToggleSpeak={toggleSpeak} />
        ))}
        {!p?.practiceCompleted && (
          <>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onPickPhoto} />
            <Button variant="success" size="lg" className="w-full" disabled={uploading} onClick={() => fileRef.current?.click()}>
              <Camera className="h-6 w-6" /> {uploading ? 'Ong Số đang xem ảnh...' : 'Chụp ảnh thực hành'}
            </Button>
            <Button variant="ghost" size="md" className="w-full" onClick={owe}>
              <Clock className="h-5 w-5" /> Để sau (cho nợ)
            </Button>
          </>
        )}
        {practiceResult && (
          <div className={`rounded-2xl p-4 text-lg ${practiceResult.passed ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
            {practiceResult.error
              ? practiceResult.error
              : practiceResult.passed
                ? `🎉 Tuyệt vời! ${practiceResult.vision?.feedback ?? 'Bạn đã thực hành thành công.'}`
                : `Chưa đúng rồi: ${practiceResult.vision?.feedback ?? 'Hãy thử chụp lại nhé.'}`}
          </div>
        )}
      </StepCard>

      {p?.progressPercent === 100 && (
        <Card className="flex flex-col gap-3 bg-green-50 dark:bg-green-900/30">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 shrink-0 text-green-600" />
            <p className="text-lg font-bold text-green-700 dark:text-green-300">Hoàn thành kỹ năng này! +{skill.xpReward} điểm</p>
          </div>
          {nextSkill && (
            <Button variant="success" size="lg" className="w-full" onClick={() => navigate(`/skill/${nextSkill.id}`)}>
              {nextSkill.icon ?? '📘'} Học tiếp: {nextSkill.name} <ArrowRight className="h-5 w-5" />
            </Button>
          )}
          <div className="flex gap-2">
            <Button asChild variant="outline" size="md" className="flex-1">
              <Link to="/journey">Khám phá thêm</Link>
            </Button>
            <Button asChild variant="ghost" size="md" className="flex-1">
              <Link to="/"><HomeIcon className="h-5 w-5" /> Trang chủ</Link>
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function StepCard({ label, done, children }: { label: string; done: boolean; children: React.ReactNode }) {
  return (
    <Card className={done ? 'border-green-300' : ''}>
      <div className="mb-2 flex items-center gap-2">
        {done ? <CheckCircle2 className="h-6 w-6 text-green-600" /> : <span className="h-6 w-6 rounded-full border-2 border-honey-400" />}
        <h2 className="text-xl font-bold">{label}</h2>
        {done && (
          <span className="ml-auto rounded-full bg-green-100 px-2.5 py-0.5 text-sm font-bold text-green-700 dark:bg-green-900/40 dark:text-green-300">
            ✓ Đã hoàn thành
          </span>
        )}
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </Card>
  );
}

function LessonBlock({
  lesson, speakingId, onToggleSpeak,
}: { lesson: Lesson; speakingId: string | null; onToggleSpeak: (t: string, id: string) => void }) {
  const sid = `lesson-${lesson.id}`;
  return (
    <div className="rounded-2xl bg-honey-50 p-4 dark:bg-slate-700/40">
      <div className="mb-1 flex items-start justify-between gap-2">
        <h3 className="text-lg font-bold">{lesson.title}</h3>
        <SpeakButton
          variant="pill"
          active={speakingId === sid}
          onToggle={() => onToggleSpeak(`${lesson.title}. ${lesson.content}`, sid)}
        />
      </div>
      <p className="text-lg leading-relaxed text-slate-700 dark:text-slate-200">{lesson.content}</p>
    </div>
  );
}
