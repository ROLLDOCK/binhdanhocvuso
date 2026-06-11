import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { storage } from '@/platform/storage';

interface ThemeState {
  dark: boolean;
  toggle: () => void;
}
const ThemeContext = createContext<ThemeState | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(() => storage.get('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    storage.set('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <ThemeContext.Provider value={{ dark, toggle: () => setDark((d) => !d) }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme phải nằm trong ThemeProvider');
  return ctx;
}
