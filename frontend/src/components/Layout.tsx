import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Home, Compass, MessageCircleHeart, Award, User, Moon, Sun, Flame, ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { EmergencyButton } from '@/components/EmergencyButton';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/', label: 'Trang chủ', icon: Home, end: true },
  { to: '/journey', label: 'Hành trình', icon: Compass },
  { to: '/ong-so', label: 'Ong Số', icon: MessageCircleHeart },
  { to: '/badges', label: 'Huy hiệu', icon: Award },
  { to: '/profile', label: 'Hồ sơ', icon: User },
];

export function Layout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-honey-50 dark:bg-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-2 bg-gradient-to-r from-honey-500 to-honey-600 px-4 py-3 text-white shadow-md">
        <Link to="/profile" className="flex items-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/25 text-2xl">🐝</div>
          <div className="leading-tight">
            <p className="text-sm font-medium opacity-90">{user?.level?.name ?? 'Mầm số'}</p>
            <p className="text-lg font-bold">{user?.totalXp ?? 0} điểm</p>
          </div>
        </Link>
        <div className="flex items-center gap-1">
          <span className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-base font-bold">
            <Flame className="h-5 w-5" /> {user?.currentStreak ?? 0}
          </span>
          <Link to="/kiem-tra-lua-dao" aria-label="Kiểm tra lừa đảo" className="rounded-full p-2.5 hover:bg-white/20">
            <ShieldAlert className="h-6 w-6" />
          </Link>
          <button onClick={toggle} aria-label="Đổi giao diện" className="rounded-full p-2.5 hover:bg-white/20">
            {dark ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
          </button>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            aria-label="Đăng xuất"
            className="rounded-full p-2.5 hover:bg-white/20"
          >
            <LogOut className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 pb-28 pt-4">
        <Outlet />
      </main>

      {/* Nút trợ giúp khẩn (nổi trên mọi trang) */}
      <EmergencyButton />

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-md -translate-x-1/2 justify-around border-t border-honey-100 bg-white px-2 py-2 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] dark:border-slate-700 dark:bg-slate-900">
        {navItems.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-sm font-semibold',
                isActive ? 'text-honey-700' : 'text-slate-500',
              )
            }
          >
            <n.icon className="h-7 w-7" />
            {n.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
