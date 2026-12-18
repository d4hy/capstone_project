import { apiFetch } from '@/lib/api';
import { Link } from 'react-router';
import { RegistrationForm, type CreateUserRequest } from '@/components/RegistrationForm';

function registerCustomer(request: CreateUserRequest): Promise<Response> {
  // fetch sends this relative path to the frontend's origin (usually localhost:5173).
  // Vite matches /api in vite.config.ts, forwards the request to Spring Boot on
  // localhost:8080, then passes Spring Boot's response back to the browser.
  return apiFetch('/api/v1/customers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
}

export function CustomerRegistrationPage() {
  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <Link to="/" className="text-sm underline underline-offset-4">Back to home</Link>
      <section className="mt-6 rounded-xl border bg-card p-6 text-card-foreground sm:p-8">
        <h1 className="text-2xl font-semibold">Create a customer account</h1>
        <RegistrationForm
          submitRegistration={registerCustomer}
          successMessage="Your customer account was created."
        />
      </section>
    </main>
  );
}
