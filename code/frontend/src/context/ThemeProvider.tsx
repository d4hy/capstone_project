/**
 * Owns the app's theme state and shares it with components through React context.
 * It starts with the saved mode or the system preference and saves changes in
 * localStorage. It also toggles the "dark" class on <html> so Tailwind utilities
 * and the color variables in index.css update across the app.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { ThemeContext, type Theme } from './theme';

const themeStorageKey = 'capstone-bank-theme';

function getInitialTheme(): Theme {
  try {
    const savedTheme = window.localStorage.getItem(themeStorageKey);
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  } catch {
    // Use the system preference when browser storage is unavailable.
  }
  // With no saved theme, check the system preference. A match means dark mode.
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      window.localStorage.setItem(themeStorageKey, nextTheme);
    } catch {
      // Keep the selection in memory when browser storage is unavailable.
    }
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>
    {children}
    </ThemeContext.Provider>;
}
