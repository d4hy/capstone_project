import { useEffect, useState } from 'react'
import { Landmark, Moon, Sun } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { Button } from '@/components/ui/button'

const themeStorageKey = 'capstone-bank-theme'

function initialDarkMode() {
  try {
    const savedTheme = window.localStorage.getItem(themeStorageKey)
    if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme === 'dark'
  } catch {
    // The toggle still works for this visit when browser storage is unavailable.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function Navbar() {
  const [isDark, setIsDark] = useState(initialDarkMode)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  function toggleTheme() {
    const nextTheme = !isDark
    setIsDark(nextTheme)
    try {
      window.localStorage.setItem(themeStorageKey, nextTheme ? 'dark' : 'light')
    } catch {
      // Keep the current selection in memory when browser storage is unavailable.
    }
  }

  return (
    <header className="border-b border-border bg-background">
      <nav aria-label="Main navigation" className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <Link to="/" className="inline-flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Landmark className="size-5" aria-hidden="true" />
          </span>
          Capstone Bank
        </Link>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost">
            <NavLink to="/register" className="aria-[current=page]:bg-accent">Register</NavLink>
          </Button>
          <Button type="button" variant="outline" size="icon" aria-label="Dark mode" aria-pressed={isDark} title={isDark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>
            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </Button>
        </div>
      </nav>
    </header>
  )
}
