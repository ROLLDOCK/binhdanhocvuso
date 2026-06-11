import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { UserDTO, LoginInput } from '@shared/schema';
import api from '@/lib/api';
import { getAccessToken, getStoredUserRaw, setStoredUser, setTokens, clearAuth } from '@/lib/token';

interface AuthState {
  user: UserDTO | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<UserDTO>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUser: (u: UserDTO) => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserDTO | null>(() => {
    const raw = getStoredUserRaw();
    return raw ? (JSON.parse(raw) as UserDTO) : null;
  });
  const [loading, setLoading] = useState(true);

  const setUser = useCallback((u: UserDTO) => {
    setUserState(u);
    setStoredUser(u);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getAccessToken()) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/users/me');
      setUser(data.data);
    } catch {
      /* token hỏng -> interceptor xử lý */
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (input: LoginInput) => {
      const { data } = await api.post('/auth/login', input);
      setTokens(data.data.accessToken, data.data.refreshToken);
      setUser(data.data.user);
      return data.data.user as UserDTO;
    },
    [setUser],
  );

  const logout = useCallback(() => {
    clearAuth();
    setUserState(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout, refreshUser, setUser }),
    [user, loading, login, logout, refreshUser, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải nằm trong AuthProvider');
  return ctx;
}
