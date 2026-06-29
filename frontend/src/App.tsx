import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Spinner } from './components/ui/spinner';
import { NavigationBridge } from './platform/NavigationBridge';

const Login = lazy(() => import('./pages/Login'));
const Home = lazy(() => import('./pages/Home'));
const Journey = lazy(() => import('./pages/Journey'));
const World = lazy(() => import('./pages/World'));
const Skill = lazy(() => import('./pages/Skill'));
const Game = lazy(() => import('./pages/Game'));
const AskOngSo = lazy(() => import('./pages/AskOngSo'));
const AntiScam = lazy(() => import('./pages/AntiScam'));
const Profile = lazy(() => import('./pages/Profile'));
const Badges = lazy(() => import('./pages/Badges'));
const Achievements = lazy(() => import('./pages/Achievements'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const Library = lazy(() => import('./pages/Library'));
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));

function Protected({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner label="Đang tải..." />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Spinner label="Đang tải..." /></div>}>
      <NavigationBridge />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin/*" element={<AdminApp />} />
        <Route
          element={
            <Protected>
              <Layout />
            </Protected>
          }
        >
          <Route path="/" element={<Home />} />
          <Route path="/journey" element={<Journey />} />
          <Route path="/world/:code" element={<World />} />
          <Route path="/skill/:id" element={<Skill />} />
          <Route path="/skill/:id/game" element={<Game />} />
          <Route path="/ong-so" element={<AskOngSo />} />
          <Route path="/kiem-tra-lua-dao" element={<AntiScam />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/badges" element={<Badges />} />
          <Route path="/cong-trang" element={<Achievements />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/thu-vien" element={<Library />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
