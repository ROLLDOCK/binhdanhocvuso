import { useState, type ReactNode } from 'react';
import { BookOpen, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { storage } from '@/platform/storage';

const KEY = 'onboarded_v1';
export const hasOnboarded = () => storage.get(KEY) === '1';
const markOnboarded = () => storage.set(KEY, '1');

const SLIDES: { icon: ReactNode; title: string; text: string }[] = [
  { icon: <span className="text-5xl leading-none">🐝</span>, title: 'Xin chào! Mình là Ong Số', text: 'Mình sẽ cùng bạn học kỹ năng số thật dễ dàng, từng bước một.' },
  { icon: <BookOpen className="h-10 w-10 text-honey-700" />, title: 'Học theo 3 bước', text: 'Nhận diện → Hiểu → Thực hành. Mỗi bài đều có nút Nghe để đọc to giúp bạn.' },
  { icon: <ShieldCheck className="h-10 w-10 text-honey-700" />, title: 'An toàn trên mạng', text: 'Gặp tin nhắn lạ, nghi lừa đảo? Bấm “Kiểm tra lừa đảo”, mình kiểm tra giúp bạn ngay.' },
];

/** Hướng dẫn nhanh cho người dùng lần đầu. Tự lưu cờ đã xem. */
export function Onboarding({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const last = i === SLIDES.length - 1;
  const s = SLIDES[i];
  const finish = () => {
    markOnboarded();
    onDone();
  };
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl dark:bg-slate-800">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-honey-100 dark:bg-slate-700">{s.icon}</div>
        <h2 className="mt-3 text-2xl font-extrabold">{s.title}</h2>
        <p className="mt-2 text-lg leading-relaxed text-slate-600 dark:text-slate-300">{s.text}</p>
        <div className="mt-4 flex justify-center gap-1.5">
          {SLIDES.map((_, k) => (
            <span key={k} className={cn('h-2.5 w-2.5 rounded-full', k === i ? 'bg-honey-500' : 'bg-honey-200 dark:bg-slate-600')} />
          ))}
        </div>
        <div className="mt-5 flex gap-2">
          <Button variant="ghost" className="flex-1" onClick={finish}>Bỏ qua</Button>
          <Button className="flex-1" onClick={() => (last ? finish() : setI(i + 1))}>{last ? 'Bắt đầu' : 'Tiếp →'}</Button>
        </div>
      </div>
    </div>
  );
}
