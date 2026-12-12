import { Button } from '@/components/ui/button';
import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';

type CreateUserRequest = {
  username: string
  password: string
  firstName: string
  lastName: string
  email: string
};

export function CustomerRegistrationPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const submitting = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const request: CreateUserRequest = {
      username: String(fields.get('username')).trim(),
      password: String(fields.get('password')),
      firstName: String(fields.get('firstName')).trim(),
      lastName: String(fields.get('lastName')).trim(),
      email: String(fields.get('email')).trim(),
    };

    setError('');
    if (!/^[a-z0-9_.-]{3,50}$/i.test(request.username)) {
      setError('Username must contain 3–50 letters, digits, dots, underscores, or hyphens.');
      return;
    }
    if (!request.password.trim() || !request.firstName || !request.lastName) {
      setError('Enter a first name, last name, and password that contain more than spaces.');
      return;
    }

    submitting.current = true;
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/v1/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (response.status === 201) {
        form.reset();
        setIsRegistered(true);
      } else if (response.status === 409) {
        setError('That username is already registered. Choose a different username.');
      } else if (response.status === 400) {
        const problem = await response.json().catch(() => null);
        setError(typeof problem?.detail === 'string' ? problem.detail : 'Check your registration details and try again.');
      } else {
        setError('Registration is unavailable right now. Try again later.');
      }
    } catch {
      setError('Could not reach the registration service. Check your connection and try again.');
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }

  const inputClass = 'w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';

  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <Link to="/home" className="text-sm underline underline-offset-4">Back to home</Link>
      <section className="mt-6 rounded-xl border bg-card p-6 text-card-foreground sm:p-8">
        <h1 className="text-2xl font-semibold">Create a customer account</h1>
        {isRegistered ? (
          <p className="mt-4" role="status">Your customer account was created.</p>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleSubmit} aria-busy={isSubmitting}>
            <fieldset className="space-y-4" disabled={isSubmitting}>
              <div>
                <label htmlFor="username" className="mb-1.5 block text-sm font-medium">Username</label>
                <input id="username" name="username" autoComplete="username" required maxLength={50} className={inputClass} />
              </div>
              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
                <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} aria-describedby="password-hint" className={inputClass} />
                <p id="password-hint" className="mt-1 text-sm text-muted-foreground">Use 8–128 characters.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="firstName" className="mb-1.5 block text-sm font-medium">First name</label>
                  <input id="firstName" name="firstName" autoComplete="given-name" required maxLength={100} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="lastName" className="mb-1.5 block text-sm font-medium">Last name</label>
                  <input id="lastName" name="lastName" autoComplete="family-name" required maxLength={100} className={inputClass} />
                </div>
              </div>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
                <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} className={inputClass} />
              </div>
            </fieldset>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </Button>
          </form>
        )}
      </section>
    </main>
  );
}
