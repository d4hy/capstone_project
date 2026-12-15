import { Button } from '@/components/ui/button';
import { useTheme } from '@/context/theme';
import { Landmark, Moon, Sun } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router';

import { dashboards, useAuth } from '@/context/auth';

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <header className="border-b border-border bg-background">
      <nav aria-label="Main navigation" className="mx-auto flex flex-wrap max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <Link to="/" className="inline-flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid w-9 h-9 shrink-0 items-center justify-items-center rounded-xl bg-primary text-primary-foreground">
            <Landmark className="w-5 h-5" aria-hidden="true" />
          </span>
          Capstone Bank
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {/* The bank logo also links home. This text link makes Home explicit in the navbar. */}
          <Button asChild variant="ghost">
            <Link to="/">Home</Link>
          </Button>

          {user ? (
            <>
              <Button asChild variant="ghost">
                <NavLink to={dashboards[user.role]} className="aria-[current=page]:bg-accent">Dashboard</NavLink>
              </Button>
              <span className="text-sm text-muted-foreground">{user.username}</span>
              <Button variant="outline" onClick={() => {
                signOut();
                navigate('/login', { replace: true });
              }}>Sign out</Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost">
                <NavLink to="/register" className="aria-[current=page]:bg-accent">Register</NavLink>
              </Button>
              <Button asChild variant="ghost">
                <NavLink to="/login" className="aria-[current=page]:bg-accent">Sign in</NavLink>
              </Button>
            </>
          )}

          <Button type="button" variant="outline" size="icon" aria-label="Dark mode" aria-pressed={isDark} title={isDark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>
            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </Button>
        </div>
      </nav>
    </header>
  );
}
