import { Button } from '@/components/ui/button';
import { useTheme } from '@/context/theme';
import { Landmark, Moon, Sun } from 'lucide-react';
import { Link, NavLink } from 'react-router';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <header className="border-b border-border bg-background">
      <nav aria-label="Main navigation" className="container flex items-center justify-between gap-3 py-4">
        <Link to="/" className="inline-flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Landmark className="size-5" aria-hidden="true" />
          </span>
          Capstone Bank
        </Link>
        <div className="flex items-center gap-2">
          {/* asChild passes the Button styles and props to NavLink.
              Register renders as a single link styled like a button. */}
          <Button asChild variant="ghost">
            <NavLink to="/register" className="aria-[current=page]:bg-accent">Register</NavLink>
          </Button>
          <Button type="button" variant="outline" size="icon" aria-label="Dark mode" aria-pressed={isDark} title={isDark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>
            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </Button>
        </div>
      </nav>
    </header>
  );
}
