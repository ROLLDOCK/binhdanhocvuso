import { useRef, useState } from 'react';
import { ShieldAlert, Camera, Send, CheckCircle2, AlertTriangle, type LucideIcon } from 'lucide-react';
import api from '@/lib/api';
import { OngSo } from '@/components/OngSo';
import { SpeakButton } from '@/components/SpeakButton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSpeech } from '@/hooks/useSpeech';

interface ScamResult {
  riskLevel: 'an_toan' | 'nghi_ngo' | 'nguy_hiem';
  score: number;
  reasons: string[];
  advice: string[];
  summary: string;
}

const RISK_UI: Record<string, { label: string; cls: string; Icon: LucideIcon }> = {
  an_toan: { label: 'An toàn', cls: 'bg-green-50 text-green-700 border-green-300', Icon: CheckCircle2 },
  nghi_ngo: { label: 'Nghi ngờ', cls: 'bg-amber-50 text-amber-700 border-amber-300', Icon: AlertTriangle },
  nguy_hiem: { label: 'Nguy hiểm', cls: 'bg-red-50 text-red-700 border-red-300', Icon: ShieldAlert },
};

export default function AntiScam() {
  const { toggleSpeak, speakingId } = useSpeech();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScamResult | null>(null);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const analyze = async (file?: File) => {
    if (!text.trim() && !file) {
      setError('Hãy dán nội dung hoặc chụp ảnh tin nhắn nghi ngờ.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const fd = new FormData();
      if (text.trim()) fd.append('text', text.trim());
      if (file) fd.append('image', file);
      const { data } = await api.post('/ai/anti-scam', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(data.data);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Chưa kiểm tra được. Có thể cần cấu hình AI.');
    } finally {
      setLoading(false);
    }
  };

  const ui = result ? RISK_UI[result.riskLevel] : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-8 w-8 text-red-500" />
        <h1 className="text-2xl font-extrabold">Kiểm tra lừa đảo</h1>
      </div>
      <OngSo message="Dán tin nhắn hoặc chụp ảnh nghi ngờ, Ong Số kiểm tra giúp bạn nhé!" />

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        placeholder="Dán nội dung tin nhắn nghi ngờ vào đây..."
        className="w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-lg outline-none focus:border-honey-500 dark:bg-slate-800 dark:border-slate-600"
      />
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-red-600">{error}</p>}

      <div className="flex gap-2">
        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && analyze(e.target.files[0])} />
        <Button variant="outline" size="lg" className="flex-1" onClick={() => fileRef.current?.click()} disabled={loading}>
          <Camera className="h-6 w-6" /> Chụp ảnh
        </Button>
        <Button variant="danger" size="lg" className="flex-1" onClick={() => analyze()} disabled={loading}>
          <Send className="h-6 w-6" /> {loading ? 'Đang kiểm tra...' : 'Kiểm tra'}
        </Button>
      </div>

      {result && ui && (
        <Card className={`border-2 ${ui.cls}`}>
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-2xl font-extrabold"><ui.Icon className="h-7 w-7" /> {ui.label}</p>
            <div className="flex shrink-0 items-center gap-2">
              <span className="text-lg font-bold">{result.score}/100</span>
              <SpeakButton
                active={speakingId === 'scam'}
                onToggle={() =>
                  toggleSpeak(
                    `${ui.label}. ${result.summary}. ` +
                      (result.reasons?.length ? `Dấu hiệu: ${result.reasons.join('. ')}. ` : '') +
                      (result.advice?.length ? `Nên làm: ${result.advice.join('. ')}.` : ''),
                    'scam',
                  )
                }
              />
            </div>
          </div>
          <p className="mt-2 text-lg font-medium">{result.summary}</p>
          {result.reasons?.length > 0 && (
            <div className="mt-3">
              <p className="font-bold">Dấu hiệu:</p>
              <ul className="ml-5 list-disc text-lg">{result.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          )}
          {result.advice?.length > 0 && (
            <div className="mt-3">
              <p className="font-bold">Nên làm:</p>
              <ul className="ml-5 list-disc text-lg">{result.advice.map((a, i) => <li key={i}>{a}</li>)}</ul>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
