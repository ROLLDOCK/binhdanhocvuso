import { useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { OngSo } from '@/components/OngSo';
import { VoiceButton } from '@/components/VoiceButton';
import { SpeakButton } from '@/components/SpeakButton';
import { Button } from '@/components/ui/button';
import { useSpeech } from '@/hooks/useSpeech';
import { getAccessToken } from '@/lib/token';

interface Msg { role: 'user' | 'assistant'; content: string }

const SUGGESTIONS = ['OTP là gì?', 'Cách quét mã QR?', 'VNeID dùng để làm gì?', 'Làm sao tránh lừa đảo?'];

export default function AskOngSo() {
  const { toggleSpeak, speakingId } = useSpeech();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || streaming) return;
    setInput('');
    const history = messages.slice(-8);
    setMessages((m) => [...m, { role: 'user', content: message }, { role: 'assistant', content: '' }]);
    setStreaming(true);
    try {
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          Authorization: `Bearer ${getAccessToken() ?? ''}`,
        },
        body: JSON.stringify({ message, history }),
      });

      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => null);
        appendToLast(j?.message ?? 'Ong Số chưa trả lời được. Vui lòng thử lại sau.');
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: 'assistant', content: full };
          return copy;
        });
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
      }
      // Không tự đọc — người dùng bấm nút loa nếu muốn nghe (tránh đọc tràn lan câu dài).
    } catch {
      appendToLast('Có lỗi kết nối. Vui lòng thử lại.');
    } finally {
      setStreaming(false);
    }
  };

  const appendToLast = (txt: string) =>
    setMessages((m) => {
      const copy = [...m];
      copy[copy.length - 1] = { role: 'assistant', content: txt };
      return copy;
    });

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col">
      <h1 className="mb-2 text-2xl font-extrabold">Hỏi Ong Số 🐝</h1>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto pb-2">
        {messages.length === 0 && (
          <div className="flex flex-col items-center gap-4 pt-6">
            <OngSo message="Bạn muốn hỏi gì về kỹ năng số? Mình giúp với!" />
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-full border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
            <div
              className={
                m.role === 'user'
                  ? 'max-w-[85%] rounded-2xl rounded-br-sm bg-brand-500 px-4 py-3 text-lg text-white'
                  : 'max-w-[85%] rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 text-lg dark:border-slate-700 dark:bg-slate-800'
              }
            >
              {m.content || (streaming && i === messages.length - 1 ? 'Ong Số đang nghĩ…' : '')}
              {m.role === 'assistant' && m.content && (
                <span className="ml-2 inline-flex align-middle">
                  <SpeakButton
                    active={speakingId === `msg-${i}`}
                    onToggle={() => toggleSpeak(m.content, `msg-${i}`)}
                    className="h-9 w-9 bg-transparent shadow-none"
                  />
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-2">
        <VoiceButton onText={(t) => send(t)} />
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send(input)}
          placeholder="Nhập câu hỏi..."
          className="flex-1 rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-lg outline-none focus:border-honey-500 dark:bg-slate-800 dark:border-slate-600"
        />
        <Button size="icon" disabled={streaming} onClick={() => send(input)} aria-label="Gửi">
          <Send className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
}
