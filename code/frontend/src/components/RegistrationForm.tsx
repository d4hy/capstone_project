import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export type CreateUserRequest = {
  username: string
  password: string
  firstName: string
  lastName: string
  email: string
};

type RegistrationFormProps = {
  submitRegistration: (request: CreateUserRequest) => Promise<Response>
  successMessage: string
  successAction?: ReactNode
};

export function RegistrationForm({ submitRegistration, successMessage, successAction }: RegistrationFormProps) {
  // Generate a stable ID prefix so each label points to the right input,
  // even if more than one registration form is on the page.
  const fieldId = useId();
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
    
    // Clear any previous error message before validating and processing a new registration attempt.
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
      const response = await submitRegistration(request);

      if (response.status === 201) {
        form.reset();
        setIsRegistered(true);
      } else if (response.status === 401) {
        setError('Sign in again before submitting this form.');
      } else if (response.status === 403) {
        setError('Your account does not have permission to submit this form.');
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

  if (isRegistered) {
    return (
      <div className="mt-4 space-y-4">
        <p role="status">{successMessage}</p>
        {successAction}
      </div>
    );
  }

  return (
    <form className="mt-6 space-y-4" onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <fieldset className="space-y-4" disabled={isSubmitting}>
        <div>
          <Label htmlFor={`${fieldId}-username`} className="mb-1.5">Username</Label>
          <Input id={`${fieldId}-username`} name="username" autoComplete="username" required maxLength={50} />
        </div>
        <div>
          <Label htmlFor={`${fieldId}-password`} className="mb-1.5">Password</Label>
          <Input id={`${fieldId}-password`} name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} aria-describedby={`${fieldId}-password-hint`} />
          <p id={`${fieldId}-password-hint`} className="mt-1 text-sm text-muted-foreground">Use 8–128 characters.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor={`${fieldId}-first-name`} className="mb-1.5">First name</Label>
            <Input id={`${fieldId}-first-name`} name="firstName" autoComplete="given-name" required maxLength={100} />
          </div>
          <div>
            <Label htmlFor={`${fieldId}-last-name`} className="mb-1.5">Last name</Label>
            <Input id={`${fieldId}-last-name`} name="lastName" autoComplete="family-name" required maxLength={100} />
          </div>
        </div>
        <div>
          <Label htmlFor={`${fieldId}-email`} className="mb-1.5">Email</Label>
          <Input id={`${fieldId}-email`} name="email" type="email" autoComplete="email" required maxLength={254} />
        </div>
      </fieldset>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  );
}
