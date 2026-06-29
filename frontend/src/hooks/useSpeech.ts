import { useCallback, useEffect, useRef, useState } from 'react';
import { ttsSupported, sttSupported, getViVoice } from '@/platform/speech';
import { getSpeechRate } from '@/lib/speechRate';

/** TTS (đọc to) + STT (nói để nhập) qua lớp platform/speech, tiếng Việt. */
export function useSpeech() {
  // id của nội dung đang được đọc (để mỗi nút "Nghe" biết mình có đang đọc không).
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  /** Đọc to `text`. `id` để phân biệt nội dung (mặc định '_'); nhờ đó bấm nghe nội dung
   *  khác trong khi đang đọc sẽ CHUYỂN sang nội dung mới (không bị dừng nhầm). */
  const speak = useCallback(
    (text: string, id = '_') => {
      if (!ttsSupported || !text) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'vi-VN';
      u.rate = getSpeechRate(); // tốc độ người dùng đã chọn (mặc định hơi chậm cho dễ nghe)
      const viVoice = getViVoice();
      if (viVoice) u.voice = viVoice;
      u.onstart = () => setSpeakingId(id);
      u.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
      u.onerror = () => setSpeakingId((cur) => (cur === id ? null : cur));
      setSpeakingId(id); // đặt ngay để UI phản hồi tức thì
      window.speechSynthesis.speak(u);
    },
    [ttsSupported],
  );

  const stop = useCallback(() => {
    if (ttsSupported) window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, [ttsSupported]);

  /** Bấm nghe 1 nội dung: đang đọc chính nó thì dừng, ngược lại đọc nó. */
  const toggleSpeak = useCallback(
    (text: string, id: string) => {
      if (speakingId === id) stop();
      else speak(text, id);
    },
    [speakingId, speak, stop],
  );

  const listen = useCallback(
    (onResult: (text: string) => void) => {
      if (!sttSupported) return;
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const rec = new SR();
      rec.lang = 'vi-VN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.onresult = (e: any) => onResult(e.results[0][0].transcript);
      recognitionRef.current = rec;
      rec.start();
    },
    [sttSupported],
  );

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  useEffect(() => () => stop(), [stop]);

  return {
    speak,
    stop,
    toggleSpeak,
    speakingId,
    speaking: speakingId !== null,
    listen,
    stopListening,
    listening,
    ttsSupported,
    sttSupported,
  };
}
