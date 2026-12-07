import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { THEME_PRESETS } from '@/data/portfolioData';

export interface ThemePreset {
  id: string;
  label: string;
  swatch: string;
}

export interface CinemaThemeContextValue {
  theme: string;
  setTheme: (theme: string) => void;
  presets: ThemePreset[];
}

const ThemeContext = createContext<CinemaThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<string>(() => {
    try {
      return localStorage.getItem('gauthaman-peach-theme') || 'peach';
    } catch {
      return 'peach';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('gauthaman-peach-theme', theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, presets: THEME_PRESETS }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useCinemaTheme(): CinemaThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useCinemaTheme must be used inside ThemeProvider');
  }
  return ctx;
}
