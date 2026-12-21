import { RegistrationForm } from '@/components/RegistrationForm';

import { useAuth } from '@/context/auth';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router';

export function EmployeeRegistrationPage() {
  const { authenticatedFetch } = useAuth();
  return (
    <main className="mx-auto max-w-lg px-6 py-12 ">
      <section className="rounded-xl border bg-card p-6 text-card-foreground sm:p-8">
        <h1 className="text-2xl font-semibold">Create an employee account</h1>
        <RegistrationForm
          submitRegistration={request => authenticatedFetch('/api/v1/employees', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request),
          })}
          successMessage="The employee account was created."
          successAction={(
            <Button asChild size="lg">
              <Link to="/adminDashboard">Return to Admin Dashboard</Link>
            </Button>
          )}
        />
      </section>
    </main>
  );
}
