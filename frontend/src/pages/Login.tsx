import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { OngSo } from '@/components/OngSo';
import { Button } from '@/components/ui/button';

interface Commune {
  id: number;
  name: string;
}

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const expired = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('expired') === '1';
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [communeId, setCommuneId] = useState<number | ''>('');
  const [communes, setCommunes] = useState<Commune[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    api.get('/communes').then((r) => setCommunes(r.data.data)).catch(() => undefined);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ fullName, phone, communeId: communeId === '' ? undefined : Number(communeId) });
      navigate('/', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Đăng nhập chưa được, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'w-full rounded-2xl border-2 border-honey-200 bg-white px-4 py-4 text-xl outline-none focus:border-honey-500 dark:bg-slate-800 dark:border-slate-600';

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-6 py-10">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-honey-700 dark:text-honey-400">Bình Dân Học Vụ Số</h1>
        <p className="mt-1 text-lg text-slate-500">Học kỹ năng số cùng Ong Số 🐝</p>
      </div>
      {expired && (
        <p className="rounded-2xl bg-amber-50 px-4 py-3 text-center text-lg font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
          Phiên đăng nhập đã hết hạn. Bạn vui lòng đăng nhập lại nhé.
        </p>
      )}
      <OngSo message="Xin chào! Cho Ong Số biết tên và số điện thoại để bắt đầu nhé." className="justify-center" />

      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-lg font-semibold">Họ và tên</label>
          <input className={inputCls} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Ví dụ: Nguyễn Thị Lan" required />
        </div>
        <div>
          <label className="mb-1 block text-lg font-semibold">Số điện thoại</label>
          <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" placeholder="0xxxxxxxxx" required />
        </div>
        <div>
          <label className="mb-1 block text-lg font-semibold">Xã/Phường (không bắt buộc)</label>
          <select className={inputCls} value={communeId} onChange={(e) => setCommuneId(e.target.value === '' ? '' : Number(e.target.value))}>
            <option value="">— Chọn xã/phường —</option>
            {communes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-lg text-red-600">{error}</p>}
        <Button type="submit" size="xl" disabled={loading}>
          {loading ? 'Đang vào...' : 'Bắt đầu học 🌱'}
        </Button>
      </form>
    </div>
  );
}
