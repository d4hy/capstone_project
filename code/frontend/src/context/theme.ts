/**
 * Primarily defines the allowed theme modes and the shape of the shared value.
 * It also creates the React context and exports useTheme() to read its value.
 * ThemeProvider initializes the actual mode and supplies the toggle function.
 */
import { createContext, useContext } from 'react';

export type Theme = 'light' | 'dark';

type ThemeContextValue = {
  theme: Theme
  toggleTheme: () => void
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
