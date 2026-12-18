import { Button } from '@/components/ui/button';
import { Link } from 'react-router';

function Dashboard() {
  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <section className="rounded-xl border bg-card p-6 text-card-foreground">

        <h1 className="text-2xl font-semibold">
          Dashboard
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Welcome to your banking dashboard.
        </p>

        <div className="mt-6 flex flex-col gap-4">

          <Button asChild size="lg" className="w-full">
            <Link to="/deposit">
              Deposit
            </Link>
          </Button>

          <Button asChild variant="outline" size="lg" className="w-full">
            <Link to="/withdraw">
              Withdraw
            </Link>
          </Button>

         <Button asChild variant="outline" size="lg" className="w-full">
            <Link to="/accounts">
              View my accounts
            </Link>
          </Button>

         <Button asChild variant="outline" size="lg" className="w-full">
            <Link to="/accounts/personal/apply">
              Apply for an individual account
            </Link>
          </Button>

          <Button asChild variant="outline" size="lg" className="w-full">
            <Link to="/accounts/joint/apply">
              Apply for a joint account
            </Link>
          </Button>

        </div>
      </section>
    </main>
  );
}

export default Dashboard;