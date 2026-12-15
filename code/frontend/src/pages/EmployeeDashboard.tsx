import { useAuth } from '@/context/auth';

export function EmployeeDashboard() {
  const { user } = useAuth();
  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <section className="rounded-xl border bg-card p-6 text-card-foreground sm:p-8">
        <h1 className="text-2xl font-semibold">Employee dashboard</h1>
        <p className="mt-2 text-sm text-muted-foreground">Signed in as {user?.username}</p>
      </section>
    </main>
  );
}
