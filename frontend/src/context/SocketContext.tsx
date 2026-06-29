import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Socket } from 'socket.io-client';
import { getSocket } from '@/lib/socket';
import { getAccessToken } from '@/lib/token';
import { useAuth } from './AuthContext';
import { fireConfetti } from '@/components/ConfettiBurst';

interface Toast {
  id: number;
  text: string;
  icon?: string;
}
interface SocketState {
  socket: Socket | null;
  toasts: Toast[];
}
const SocketContext = createContext<SocketState>({ socket: null, toasts: [] });

export function SocketProvider({ children }: { children: ReactNode }) {
  const { user, refreshUser } = useAuth();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!user) return;
    const socket = getSocket();
    socketRef.current = socket;
    // Gửi kèm token để server xác thực; re-join khi reconnect (mất mạng rồi vào lại).
    const joinRoom = () => socket.emit('join', user.id, getAccessToken());
    joinRoom();
    socket.on('connect', joinRoom);

    const pushToast = (text: string, icon?: string) => {
      const id = Date.now() + Math.random();
      setToasts((t) => [...t, { id, text, icon }]);
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
    };

    const onBadge = (b: { name: string; icon?: string }) => {
      fireConfetti();
      pushToast(`Bạn nhận huy hiệu: ${b.name}`, b.icon ?? '🏅');
      refreshUser();
    };
    const onXp = (p: { levelUp?: boolean; level?: { name: string } }) => {
      if (p.levelUp && p.level) {
        fireConfetti();
        pushToast(`Chúc mừng! Bạn lên cấp ${p.level.name}`, '⬆️');
      }
      refreshUser();
    };

    socket.on('badge:earned', onBadge);
    socket.on('xp:update', onXp);
    return () => {
      socket.off('connect', joinRoom);
      socket.off('badge:earned', onBadge);
      socket.off('xp:update', onXp);
    };
  }, [user, refreshUser]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, toasts }}>
      {children}
      {/* Toast realtime */}
      <div className="fixed top-4 left-1/2 z-[100] flex w-[92%] max-w-md -translate-x-1/2 flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-lg font-semibold shadow-lg dark:border-slate-700 dark:bg-slate-800"
          >
            <span className="text-2xl">{t.icon}</span>
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
