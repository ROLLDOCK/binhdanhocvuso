import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function useAdminApi(token: string | null) {
  return useMemo(
    () =>
      axios.create({
        baseURL: '/api',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }),
    [token],
  );
}

export default function AdminApp() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('adminToken'));
  const api = useAdminApi(token);

  if (!token) return <AdminLogin onLogin={(t) => { localStorage.setItem('adminToken', t); setToken(t); }} />;

  return (
    <div className="mx-auto max-w-3xl p-4">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-honey-700">Quản trị · Bình Dân Học Vụ Số</h1>
        <div className="flex gap-2">
          <Link to="/" className="rounded-xl bg-honey-100 px-3 py-2 font-semibold">Về app</Link>
          <button onClick={() => { localStorage.removeItem('adminToken'); setToken(null); }} className="rounded-xl bg-red-100 px-3 py-2 font-semibold text-red-700">Đăng xuất</button>
        </div>
      </header>
      <Dashboard api={api} />
    </div>
  );
}

function AdminLogin({ onLogin }: { onLogin: (t: string) => void }) {
  const api = useAdminApi(null);
  const [username, setUsername] = useState('Admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/admin/login', { username, password });
      onLogin(data.data.accessToken);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Đăng nhập thất bại');
    }
  };
  const cls = 'w-full rounded-xl border-2 border-honey-200 px-4 py-3 text-lg outline-none focus:border-honey-500';
  return (
    <form onSubmit={submit} className="mx-auto mt-20 flex max-w-sm flex-col gap-3 p-6">
      <h1 className="text-center text-2xl font-extrabold text-honey-700">Quản trị</h1>
      <input className={cls} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Tài khoản" />
      <input className={cls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mật khẩu" />
      {error && <p className="text-red-600">{error}</p>}
      <button className="rounded-xl bg-honey-500 py-3 text-lg font-bold text-white">Đăng nhập</button>
      <p className="text-center text-sm text-slate-400">Mặc định: Admin / Admin@123</p>
    </form>
  );
}

function Dashboard({ api }: { api: ReturnType<typeof useAdminApi> }) {
  const [tab, setTab] = useState<'overview' | 'skills'>('overview');
  return (
    <div>
      <div className="mb-4 flex gap-2">
        {(['overview', 'skills'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-xl px-4 py-2 font-semibold ${tab === t ? 'bg-honey-500 text-white' : 'bg-honey-100'}`}>
            {t === 'overview' ? 'Tổng quan' : 'Kỹ năng & Câu hỏi'}
          </button>
        ))}
      </div>
      {tab === 'overview' ? <Overview api={api} /> : <Skills api={api} />}
    </div>
  );
}

function Overview({ api }: { api: ReturnType<typeof useAdminApi> }) {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.get('/admin/overview').then((r) => setData(r.data.data)).catch(() => undefined); }, [api]);
  if (!data) return <p>Đang tải...</p>;
  const c = data.counts;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {Object.entries(c).map(([k, v]) => (
        <div key={k} className="rounded-2xl border border-honey-100 bg-white p-4 text-center">
          <p className="text-3xl font-extrabold text-honey-600">{String(v)}</p>
          <p className="text-sm capitalize text-slate-500">{k}</p>
        </div>
      ))}
    </div>
  );
}

function Skills({ api }: { api: ReturnType<typeof useAdminApi> }) {
  const [skills, setSkills] = useState<any[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [generated, setGenerated] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const loadSkills = () => api.get('/admin/skills').then((r) => setSkills(r.data.data));
  useEffect(() => { loadSkills(); }, [api]);

  const openSkill = (id: number) => {
    setSel(id);
    setGenerated([]);
    api.get(`/admin/questions?skillId=${id}`).then((r) => setQuestions(r.data.data));
  };

  const generate = async () => {
    if (!sel) return;
    setBusy(true);
    setMsg('');
    try {
      const { data } = await api.post('/ai/generate-question', { skillId: sel, type: 'dung_sai', count: 3 });
      setGenerated(data.data.questions);
    } catch (e: any) {
      setMsg(e?.response?.data?.message ?? 'Cần cấu hình GOOGLE_GENERATIVE_AI_API_KEY để dùng AI.');
    } finally {
      setBusy(false);
    }
  };

  const saveGenerated = async (q: any) => {
    await api.post('/admin/questions', {
      skillId: sel,
      type: 'dung_sai',
      prompt: q.prompt,
      options: q.options ?? ['Đúng', 'Sai'],
      answer: q.answer ?? 0,
      xp: 10,
    });
    if (sel) openSkill(sel);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="max-h-[70vh] overflow-y-auto rounded-2xl border border-honey-100 bg-white p-3">
        <p className="mb-2 font-bold">Kỹ năng ({skills.length})</p>
        {skills.map((s) => (
          <button key={s.id} onClick={() => openSkill(s.id)} className={`block w-full rounded-xl px-3 py-2 text-left ${sel === s.id ? 'bg-honey-100 font-bold' : 'hover:bg-honey-50'}`}>
            {s.name} <span className="text-xs text-slate-400">· {s.world?.name}</span>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-honey-100 bg-white p-3">
        {!sel ? (
          <p className="text-slate-400">Chọn một kỹ năng để xem/soạn câu hỏi.</p>
        ) : (
          <>
            <div className="mb-2 flex items-center justify-between">
              <p className="font-bold">Câu hỏi ({questions.length})</p>
              <button onClick={generate} disabled={busy} className="rounded-xl bg-brand-500 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">
                {busy ? 'Đang sinh...' : '✨ Sinh bằng AI'}
              </button>
            </div>
            {msg && <p className="mb-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-700">{msg}</p>}
            <ul className="mb-3 space-y-1 text-sm">
              {questions.map((q) => <li key={q.id} className="rounded-lg bg-slate-50 px-3 py-2">{q.prompt}</li>)}
            </ul>
            {generated.length > 0 && (
              <div className="space-y-2 border-t pt-2">
                <p className="text-sm font-bold text-brand-600">Câu hỏi AI gợi ý:</p>
                {generated.map((q, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm">
                    <span>{q.prompt}</span>
                    <button onClick={() => saveGenerated(q)} className="shrink-0 rounded-lg bg-green-600 px-2 py-1 text-xs font-bold text-white">Lưu</button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
