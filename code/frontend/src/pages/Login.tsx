import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

import { useAuth } from '@/context/auth';

export function LoginPage() {
  const { signIn } = useAuth();
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;

    const fields = new FormData(event.currentTarget);
    const username = String(fields.get('username') ?? '').trim();
    const password = String(fields.get('password') ?? '');

    setError('');
    if (!username || username.includes(':') || !password.trim()) {
      setError('Enter a valid username and password.');
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    setIsSubmitting(true);
    try {
      if (!await signIn(username, password, controller.signal)) {
        setError('Incorrect username or password.');
      }
    } catch (err) {
    if (!controller.signal.aborted) {
        console.error('Login failed:', err);

        setError(
            err instanceof Error
                ? err.message
                : 'An unexpected login error occurred.'
        );
    }
} finally {
      pending.current = null;
      setIsSubmitting(false);
    }
  }

  const inputClass = 'w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';

  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <Link to="/" className="text-sm underline underline-offset-4">Back to home</Link>
      <section className="mt-6 rounded-xl border bg-card p-6 text-card-foreground sm:p-8">
        <h1 className="text-2xl font-semibold">Log in to your account</h1>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit} aria-busy={isSubmitting}>
          <fieldset className="space-y-4" disabled={isSubmitting}>
            <div>
              <label htmlFor="username" className="mb-1.5 block text-sm font-medium">Username</label>
              <input id="username" name="username" autoComplete="username" required maxLength={50} className={inputClass} />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
              <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={128} className={inputClass} />
            </div>
          </fieldset>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in…' : 'Log in'}
          </Button>
        </form>
        <p className="mt-6 text-sm text-muted-foreground">
          New to Capstone Bank?{' '}
          <Link to="/register" className="text-foreground underline underline-offset-4">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
