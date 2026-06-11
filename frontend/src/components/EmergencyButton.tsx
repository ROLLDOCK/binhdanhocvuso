import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LifeBuoy, X, ShieldAlert, Phone, Users, MessageCircleHeart } from 'lucide-react';
import { storage } from '@/platform/storage';
import { cn } from '@/lib/utils';

const CONTACT_KEY = 'emergencyContact';

/**
 * Nút "Trợ giúp khẩn" nổi cố định trên mọi trang (ý tưởng SOS từ app Lá Chắn Xanh,
 * điều chỉnh cho người lớn tuổi). Mở bảng thao tác lớn: báo lừa đảo, gọi 113,
 * gọi người thân (số tự lưu — qua platform/storage để chạy được cả Zalo), hỏi Ong Số.
 */
export function EmergencyButton() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState<string>(() => storage.get(CONTACT_KEY) ?? '');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const go = (to: string) => {
    setOpen(false);
    navigate(to);
  };
  const saveContact = () => {
    const v = draft.trim();
    if (!/^0\d{8,10}$/.test(v)) return;
    storage.set(CONTACT_KEY, v);
    setContact(v);
    setEditing(false);
  };

  return (
    <>
      {/* Nút nổi */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Trợ giúp khẩn cấp"
        className="fixed bottom-24 right-4 z-50 flex h-16 w-16 flex-col items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-600/40 ring-4 ring-red-200 active:scale-95 dark:ring-red-900"
      >
        <LifeBuoy className="h-7 w-7" />
        <span className="text-[11px] font-bold leading-none">Trợ giúp</span>
      </button>

      {/* Bảng thao tác */}
      {open && (
        <div className="fixed inset-0 z-[120] flex items-end bg-black/50" onClick={() => setOpen(false)}>
          <div
            className="w-full rounded-t-3xl bg-white p-5 pb-8 dark:bg-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-extrabold">🆘 Bạn cần giúp gì?</h2>
              <button onClick={() => setOpen(false)} aria-label="Đóng" className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-700">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <Action onClick={() => go('/kiem-tra-lua-dao')} color="bg-red-500" icon={<ShieldAlert className="h-7 w-7" />}
                title="Báo / kiểm tra lừa đảo" subtitle="Dán tin nhắn nghi ngờ để Ong Số kiểm tra" />

              <a href="tel:113" onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-2xl bg-blue-600 p-4 text-left text-white shadow-sm active:scale-[0.98]">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20"><Phone className="h-7 w-7" /></span>
                <span><span className="block text-lg font-bold">Gọi 113 (Công an)</span><span className="text-sm opacity-90">Khi nguy cấp cần hỗ trợ ngay</span></span>
              </a>

              {/* Gọi người thân */}
              {contact && !editing ? (
                <a href={`tel:${contact}`} onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-2xl bg-green-600 p-4 text-left text-white shadow-sm active:scale-[0.98]">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20"><Users className="h-7 w-7" /></span>
                  <span className="flex-1"><span className="block text-lg font-bold">Gọi người thân</span><span className="text-sm opacity-90">{contact}</span></span>
                  <button onClick={(e) => { e.preventDefault(); setDraft(contact); setEditing(true); }} className="rounded-lg bg-white/20 px-2 py-1 text-sm">Sửa</button>
                </a>
              ) : (
                <div className="rounded-2xl border-2 border-green-300 bg-green-50 p-4 dark:bg-green-900/20">
                  <p className="mb-2 flex items-center gap-2 font-bold text-green-800 dark:text-green-200"><Users className="h-6 w-6" /> Lưu số người thân để gọi nhanh</p>
                  <div className="flex gap-2">
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      inputMode="numeric"
                      placeholder="Số điện thoại con/cháu"
                      className="w-full rounded-xl border-2 border-green-300 px-3 py-2 text-lg outline-none dark:bg-slate-700"
                    />
                    <button onClick={saveContact} className="shrink-0 rounded-xl bg-green-600 px-4 font-bold text-white">Lưu</button>
                  </div>
                </div>
              )}

              <Action onClick={() => go('/ong-so')} color="bg-brand-500" icon={<MessageCircleHeart className="h-7 w-7" />}
                title="Hỏi Ong Số" subtitle="Trợ lý giúp bạn việc khó trên điện thoại" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Action({ onClick, color, icon, title, subtitle }: {
  onClick: () => void; color: string; icon: React.ReactNode; title: string; subtitle: string;
}) {
  return (
    <button onClick={onClick} className={cn('flex items-center gap-3 rounded-2xl p-4 text-left text-white shadow-sm active:scale-[0.98]', color)}>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20">{icon}</span>
      <span><span className="block text-lg font-bold">{title}</span><span className="text-sm opacity-90">{subtitle}</span></span>
    </button>
  );
}
