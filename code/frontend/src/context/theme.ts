/**
 * Defines the shared light/dark theme and exports the useTheme hook.
 * Call useTheme() in a component to read the current mode or toggle it.
 * ThemeProvider supplies those values to the entire app.
 */
import { createContext, useContext } from 'react'

export type Theme = 'light' | 'dark'

type ThemeContextValue = {
  theme: Theme
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (context === null) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}
