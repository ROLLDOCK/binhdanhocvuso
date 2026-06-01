import { Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSpeech } from '@/hooks/useSpeech';

/** Nút mic: nhấn để nói, văn bản nhận được trả qua onText. */
export function VoiceButton({ onText, size = 'icon' }: { onText: (t: string) => void; size?: 'icon' | 'lg' }) {
  const { listen, stopListening, listening, sttSupported } = useSpeech();
  if (!sttSupported) return null;
  return (
    <Button
      type="button"
      variant={listening ? 'danger' : 'outline'}
      size={size}
      aria-label={listening ? 'Đang nghe, nhấn để dừng' : 'Nhấn để nói'}
      onClick={() => (listening ? stopListening() : listen(onText))}
    >
      {listening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
      {size === 'lg' && <span>{listening ? 'Đang nghe...' : 'Nói'}</span>}
    </Button>
  );
}
