import { useEffect, useMemo, useState } from 'react';
import axios, { type AxiosInstance } from 'axios';
import { Link } from 'react-router-dom';

function useAdminApi(token: string | null): AxiosInstance {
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

const inputCls = 'w-full rounded-xl border-2 border-slate-300 px-3 py-2 text-base outline-none focus:border-honey-500';
const btn = 'rounded-xl px-3 py-2 font-semibold';

export default function AdminApp() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('adminToken'));
  const api = useAdminApi(token);

  if (!token) return <AdminLogin onLogin={(t) => { localStorage.setItem('adminToken', t); setToken(t); }} />;

  return (
    <div className="mx-auto max-w-4xl p-4">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-honey-700">Quản trị · Bình Dân Học Vụ Số</h1>
        <div className="flex gap-2">
          <Link to="/" className={`${btn} bg-honey-100`}>Về app</Link>
          <button onClick={() => { localStorage.removeItem('adminToken'); setToken(null); }} className={`${btn} bg-red-100 text-red-700`}>Đăng xuất</button>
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
  return (
    <form onSubmit={submit} className="mx-auto mt-20 flex max-w-sm flex-col gap-3 p-6">
      <h1 className="text-center text-2xl font-extrabold text-honey-700">Quản trị</h1>
      <input className={inputCls} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Tài khoản" />
      <input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mật khẩu" />
      {error && <p className="text-red-600">{error}</p>}
      <button className="rounded-xl bg-honey-500 py-3 text-lg font-bold text-white">Đăng nhập</button>
      <p className="text-center text-sm text-slate-400">Mặc định: Admin / Admin@123</p>
    </form>
  );
}

const TABS = [
  ['overview', 'Tổng quan'],
  ['skills', 'Kỹ năng'],
  ['badges', 'Huy hiệu'],
  ['dictionary', 'Từ điển'],
  ['media', 'Thư viện'],
  ['users', 'Người dùng'],
] as const;
type Tab = (typeof TABS)[number][0];

function Dashboard({ api }: { api: AxiosInstance }) {
  const [tab, setTab] = useState<Tab>('overview');
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} className={`${btn} ${tab === t ? 'bg-honey-500 text-white' : 'bg-honey-100'}`}>{label}</button>
        ))}
      </div>
      {tab === 'overview' && <Overview api={api} />}
      {tab === 'skills' && <SkillsManager api={api} />}
      {tab === 'badges' && <BadgesManager api={api} />}
      {tab === 'dictionary' && <DictionaryManager api={api} />}
      {tab === 'media' && <MediaManager api={api} />}
      {tab === 'users' && <UsersList api={api} />}
    </div>
  );
}

function Overview({ api }: { api: AxiosInstance }) {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.get('/admin/overview').then((r) => setData(r.data.data)).catch(() => undefined); }, [api]);
  if (!data) return <p>Đang tải...</p>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {Object.entries(data.counts).map(([k, v]) => (
        <div key={k} className="rounded-2xl border border-slate-200 bg-white p-4 text-center">
          <p className="text-3xl font-extrabold text-honey-600">{String(v)}</p>
          <p className="text-sm capitalize text-slate-500">{k}</p>
        </div>
      ))}
    </div>
  );
}

function SkillsManager({ api }: { api: AxiosInstance }) {
  const [skills, setSkills] = useState<any[]>([]);
  const [worlds, setWorlds] = useState<any[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [form, setForm] = useState({ code: '', name: '', worldId: '', category: 'cong_nghe', difficulty: 1, xpReward: 20 });
  const [msg, setMsg] = useState('');

  const loadSkills = () => api.get('/admin/skills').then((r) => setSkills(r.data.data));
  useEffect(() => { loadSkills(); api.get('/worlds').then((r) => setWorlds(r.data.data)); }, [api]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/admin/skills', { ...form, worldId: Number(form.worldId), difficulty: Number(form.difficulty), xpReward: Number(form.xpReward) });
      setForm({ code: '', name: '', worldId: '', category: 'cong_nghe', difficulty: 1, xpReward: 20 });
      loadSkills();
    } catch (err: any) {
      setMsg(err?.response?.data?.message ?? 'Lỗi tạo kỹ năng');
    }
  };
  const remove = async (id: number) => {
    if (!confirm('Xóa kỹ năng này?')) return;
    await api.delete(`/admin/skills/${id}`);
    if (sel === id) setSel(null);
    loadSkills();
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-3">
        <form onSubmit={create} className="rounded-2xl border border-slate-200 bg-white p-3">
          <p className="mb-2 font-bold">+ Tạo kỹ năng</p>
          <div className="grid grid-cols-2 gap-2">
            <input className={inputCls} placeholder="Mã (vd: qr2)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
            <input className={inputCls} placeholder="Tên kỹ năng" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <select className={inputCls} value={form.worldId} onChange={(e) => setForm({ ...form, worldId: e.target.value })} required>
              <option value="">— Thế giới —</option>
              {worlds.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {['cong_nghe', 'thanh_toan', 'cong_dan_so', 'an_toan', 'ai'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input className={inputCls} type="number" min={1} max={5} value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: Number(e.target.value) })} placeholder="Độ khó" />
            <input className={inputCls} type="number" value={form.xpReward} onChange={(e) => setForm({ ...form, xpReward: Number(e.target.value) })} placeholder="XP" />
          </div>
          {msg && <p className="mt-1 text-sm text-red-600">{msg}</p>}
          <button className={`${btn} mt-2 w-full bg-honey-500 text-white`}>Tạo</button>
        </form>

        <div className="max-h-[55vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3">
          <p className="mb-2 font-bold">Kỹ năng ({skills.length})</p>
          {skills.map((s) => (
            <div key={s.id} className={`flex items-center justify-between rounded-xl px-3 py-2 ${sel === s.id ? 'bg-honey-100' : 'hover:bg-slate-50'}`}>
              <button onClick={() => setSel(s.id)} className="flex-1 text-left font-medium">{s.name} <span className="text-xs text-slate-400">· {s.world?.name}</span></button>
              <button onClick={() => remove(s.id)} className="text-red-500">✕</button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-3">
        {!sel ? <p className="text-slate-400">Chọn kỹ năng để quản lý bài học & câu hỏi.</p> : <SkillDetail api={api} skillId={sel} />}
      </div>
    </div>
  );
}

function SkillDetail({ api, skillId }: { api: AxiosInstance; skillId: number }) {
  const [lessons, setLessons] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [generated, setGenerated] = useState<any[]>([]);
  const [lf, setLf] = useState({ step: 'recognize', title: '', content: '' });
  const [qf, setQf] = useState({ prompt: '', answer: 0 });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get(`/admin/lessons?skillId=${skillId}`).then((r) => setLessons(r.data.data));
    api.get(`/admin/questions?skillId=${skillId}`).then((r) => setQuestions(r.data.data));
  };
  useEffect(() => { load(); setGenerated([]); }, [skillId]);

  const addLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/admin/lessons', { skillId, ...lf });
    setLf({ step: 'recognize', title: '', content: '' });
    load();
  };
  const addQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/admin/questions', { skillId, type: 'dung_sai', prompt: qf.prompt, options: ['Đúng', 'Sai'], answer: Number(qf.answer), xp: 10 });
    setQf({ prompt: '', answer: 0 });
    load();
  };
  const generate = async () => {
    setBusy(true); setMsg('');
    try {
      const { data } = await api.post('/ai/generate-question', { skillId, type: 'dung_sai', count: 3 });
      setGenerated(data.data.questions);
    } catch (e: any) {
      setMsg(e?.response?.data?.message ?? 'Cần GOOGLE_GENERATIVE_AI_API_KEY để dùng AI.');
    } finally { setBusy(false); }
  };
  const saveGen = async (q: any) => {
    await api.post('/admin/questions', { skillId, type: 'dung_sai', prompt: q.prompt, options: q.options ?? ['Đúng', 'Sai'], answer: q.answer ?? 0, xp: 10 });
    load();
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Lessons */}
      <section>
        <p className="font-bold">Bài học ({lessons.length})</p>
        <ul className="my-2 space-y-1 text-sm">
          {lessons.map((l) => (
            <li key={l.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1">
              <span><b>{l.step}</b> — {l.title}</span>
              <button onClick={async () => { await api.delete(`/admin/lessons/${l.id}`); load(); }} className="text-red-500">✕</button>
            </li>
          ))}
        </ul>
        <form onSubmit={addLesson} className="grid grid-cols-2 gap-2">
          <select className={inputCls} value={lf.step} onChange={(e) => setLf({ ...lf, step: e.target.value })}>
            <option value="recognize">Nhận diện</option>
            <option value="understand">Hiểu</option>
            <option value="practice">Thực hành</option>
          </select>
          <input className={inputCls} placeholder="Tiêu đề" value={lf.title} onChange={(e) => setLf({ ...lf, title: e.target.value })} required />
          <textarea className={`${inputCls} col-span-2`} placeholder="Nội dung" value={lf.content} onChange={(e) => setLf({ ...lf, content: e.target.value })} required />
          <button className={`${btn} col-span-2 bg-honey-500 text-white`}>+ Thêm bài học</button>
        </form>
      </section>

      {/* Questions */}
      <section className="border-t pt-3">
        <div className="flex items-center justify-between">
          <p className="font-bold">Câu hỏi ({questions.length})</p>
          <button onClick={generate} disabled={busy} className={`${btn} bg-brand-500 text-sm text-white disabled:opacity-50`}>{busy ? 'Đang sinh...' : '✨ Sinh bằng AI'}</button>
        </div>
        {msg && <p className="my-1 rounded bg-amber-50 p-2 text-sm text-amber-700">{msg}</p>}
        <ul className="my-2 space-y-1 text-sm">
          {questions.map((q) => (
            <li key={q.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1">
              <span><b>{q.type}</b> — {q.prompt}</span>
              <button onClick={async () => { await api.delete(`/admin/questions/${q.id}`); load(); }} className="text-red-500">✕</button>
            </li>
          ))}
        </ul>
        {generated.length > 0 && (
          <div className="mb-2 space-y-1 rounded-lg bg-blue-50 p-2">
            <p className="text-sm font-bold text-brand-600">AI gợi ý:</p>
            {generated.map((q, i) => (
              <div key={i} className="flex items-center justify-between gap-2 text-sm">
                <span>{q.prompt}</span>
                <button onClick={() => saveGen(q)} className="rounded bg-green-600 px-2 py-1 text-xs text-white">Lưu</button>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={addQuestion} className="grid grid-cols-3 gap-2">
          <input className={`${inputCls} col-span-2`} placeholder="Câu hỏi Đúng/Sai" value={qf.prompt} onChange={(e) => setQf({ ...qf, prompt: e.target.value })} required />
          <select className={inputCls} value={qf.answer} onChange={(e) => setQf({ ...qf, answer: Number(e.target.value) })}>
            <option value={0}>Đáp án: Đúng</option>
            <option value={1}>Đáp án: Sai</option>
          </select>
          <button className={`${btn} col-span-3 bg-honey-500 text-white`}>+ Thêm câu hỏi</button>
        </form>
      </section>
    </div>
  );
}

function BadgesManager({ api }: { api: AxiosInstance }) {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({ code: '', name: '', icon: '🏅', rarity: 'common' });
  const load = () => api.get('/admin/badges').then((r) => setItems(r.data.data));
  useEffect(() => { load(); }, [api]);
  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/admin/badges', { ...form, criteria: { type: 'skills_count', count: 1 } });
    setForm({ code: '', name: '', icon: '🏅', rarity: 'common' });
    load();
  };
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <form onSubmit={create} className="rounded-2xl border border-slate-200 bg-white p-3">
        <p className="mb-2 font-bold">+ Tạo huy hiệu</p>
        <div className="grid grid-cols-2 gap-2">
          <input className={inputCls} placeholder="Mã" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          <input className={inputCls} placeholder="Tên" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className={inputCls} placeholder="Icon (emoji)" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <select className={inputCls} value={form.rarity} onChange={(e) => setForm({ ...form, rarity: e.target.value })}>
            {['common', 'rare', 'epic', 'legendary'].map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <p className="mt-1 text-xs text-slate-400">Tiêu chí mặc định: hoàn thành 1 kỹ năng (sửa criteria trong DB nếu cần).</p>
        <button className={`${btn} mt-2 w-full bg-honey-500 text-white`}>Tạo</button>
      </form>
      <div className="rounded-2xl border border-slate-200 bg-white p-3">
        <p className="mb-2 font-bold">Huy hiệu ({items.length})</p>
        {items.map((b) => (
          <div key={b.id} className="flex items-center justify-between rounded-xl px-2 py-1 hover:bg-slate-50">
            <span>{b.icon} {b.name} <span className="text-xs text-slate-400">· {b.rarity}</span></span>
            <button onClick={async () => { if (confirm('Xóa?')) { await api.delete(`/admin/badges/${b.id}`); load(); } }} className="text-red-500">✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function DictionaryManager({ api }: { api: AxiosInstance }) {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({ category: 'cong_nghe', term: '', description: '', example: '' });
  const load = () => api.get('/admin/dictionary').then((r) => setItems(r.data.data));
  useEffect(() => { load(); }, [api]);
  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/admin/dictionary', form);
    setForm({ category: 'cong_nghe', term: '', description: '', example: '' });
    load();
  };
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <form onSubmit={create} className="rounded-2xl border border-slate-200 bg-white p-3">
        <p className="mb-2 font-bold">+ Thêm mục từ điển</p>
        <div className="flex flex-col gap-2">
          <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {['cong_nghe', 'thanh_toan', 'cong_dan_so', 'an_toan', 'ai'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input className={inputCls} placeholder="Thuật ngữ" value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} required />
          <textarea className={inputCls} placeholder="Mô tả" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          <input className={inputCls} placeholder="Ví dụ (không bắt buộc)" value={form.example} onChange={(e) => setForm({ ...form, example: e.target.value })} />
        </div>
        <p className="mt-1 text-xs text-slate-400">Sau khi thêm, chạy <code>npm run embed</code> để cập nhật RAG.</p>
        <button className={`${btn} mt-2 w-full bg-honey-500 text-white`}>Thêm</button>
      </form>
      <div className="max-h-[60vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3">
        <p className="mb-2 font-bold">Từ điển ({items.length})</p>
        {items.map((d) => (
          <div key={d.id} className="flex items-center justify-between rounded-xl px-2 py-1 hover:bg-slate-50">
            <span><b>{d.term}</b> <span className="text-xs text-slate-400">· {d.category}</span></span>
            <button onClick={async () => { if (confirm('Xóa?')) { await api.delete(`/admin/dictionary/${d.id}`); load(); } }} className="text-red-500">✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function MediaManager({ api }: { api: AxiosInstance }) {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({ code: '', type: 'image', title: '', url: '', category: 'an_toan', tags: '' });
  const [msg, setMsg] = useState('');
  const load = () => api.get('/admin/media').then((r) => setItems(r.data.data));
  useEffect(() => { load(); }, [api]);
  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/admin/media', {
        ...form,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : undefined,
      });
      setForm({ code: '', type: 'image', title: '', url: '', category: 'an_toan', tags: '' });
      load();
    } catch (err: any) {
      setMsg(err?.response?.data?.message ?? 'Lỗi tạo media');
    }
  };
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <form onSubmit={create} className="rounded-2xl border border-slate-200 bg-white p-3">
        <p className="mb-2 font-bold">+ Thêm media</p>
        <div className="grid grid-cols-2 gap-2">
          <input className={inputCls} placeholder="Mã (vd: ic_phone)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          <select className={inputCls} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {['image', 'icon', 'video', 'audio'].map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input className={`${inputCls} col-span-2`} placeholder="Tiêu đề" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <input className={`${inputCls} col-span-2`} placeholder="URL (https://... hoặc data:image/...)" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} required />
          <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {['an_toan', 'ngan_hang', 'thanh_toan', 'cong_nghe', 'cong_dan_so', 'dich_vu_cong', 'ai', 'dak_lak', 'thuong_hieu'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input className={inputCls} placeholder="Thẻ (cách nhau dấu ,)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
        </div>
        {msg && <p className="mt-1 text-sm text-red-600">{msg}</p>}
        <p className="mt-1 text-xs text-slate-400">Nguồn mở: OpenMoji, unDraw, Pexels (ghi nguồn). Video nên host ngoài (YouTube/CDN), không nhúng nặng.</p>
        <button className={`${btn} mt-2 w-full bg-honey-500 text-white`}>Thêm</button>
      </form>
      <div className="max-h-[60vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3">
        <p className="mb-2 font-bold">Media ({items.length})</p>
        <div className="grid grid-cols-3 gap-2">
          {items.map((m) => (
            <div key={m.id} className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 p-2 text-center">
              <img src={m.thumbUrl ?? m.url} alt={m.title} className="h-14 w-14 rounded-lg object-contain" />
              <span className="line-clamp-2 text-xs font-medium">{m.title}</span>
              <button onClick={async () => { if (confirm('Xóa?')) { await api.delete(`/admin/media/${m.id}`); load(); } }} className="text-xs text-red-500">✕ Xóa</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function UsersList({ api }: { api: AxiosInstance }) {
  const [users, setUsers] = useState<any[]>([]);
  useEffect(() => { api.get('/admin/users').then((r) => setUsers(r.data.data)); }, [api]);
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-3">
      <p className="mb-2 font-bold">Người dùng ({users.length})</p>
      <table className="w-full text-left text-sm">
        <thead className="text-slate-400">
          <tr><th className="py-1">Tên</th><th>SĐT</th><th>Xã</th><th>Cấp</th><th>XP</th><th>Streak</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-t">
              <td className="py-1 font-medium">{u.fullName}</td>
              <td>{u.phone}</td>
              <td>{u.commune ?? '—'}</td>
              <td>{u.level ?? '—'}</td>
              <td>{u.totalXp}</td>
              <td>{u.currentStreak}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
