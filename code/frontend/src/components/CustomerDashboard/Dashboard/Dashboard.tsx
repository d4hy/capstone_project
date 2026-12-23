
import { Button } from '@/components/ui/button';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router';

function Dashboard() {
  return (
    <main className="min-h-screen">
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">

        {/* Dashboard heading */}
        <div className="mb-10">

          <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] leading-tight font-semibold tracking-[-0.055em]">
            Your dashboard.
          </h1>

          <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Welcome to your banking dashboard. Manage your money
            and keep track of your accounts in one place.
          </p>
        </div>

        {/* Banking actions */}
        <section aria-labelledby="banking-actions-title">
          <div className="mb-5">
            <h2
              id="banking-actions-title"
              className="text-xl font-semibold tracking-tight"
            >
              Everyday banking
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Make transactions quickly and easily.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {/* Deposit */}
            <Link
              to="/deposit"
              className="group rounded-2xl border border-border bg-card p-6 text-card-foreground transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                <ArrowDownLeft className="h-5 w-5" />
              </div>

              <h3 className="text-lg font-semibold">
                Deposit
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Add money to your bank account.
              </p>

              <div className="mt-5 flex items-center gap-2 text-sm font-medium text-accent-foreground">
                Make a deposit
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Withdraw */}
            <Link
              to="/withdraw"
              className="group rounded-2xl border border-border bg-card p-6 text-card-foreground transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-muted text-muted-foreground">
                <ArrowUpRight className="h-5 w-5" />
              </div>

              <h3 className="text-lg font-semibold">
                Withdraw
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Withdraw money from your account.
              </p>

              <div className="mt-5 flex items-center gap-2 text-sm font-medium text-accent-foreground">
                Make a withdrawal
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Transfer */}
            <Link
              to="/transfer"
              className="group rounded-2xl border border-border bg-card p-6 text-card-foreground transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-muted text-muted-foreground">
                <ArrowLeftRight className="h-5 w-5" />
              </div>

              <h3 className="text-lg font-semibold">Transfer</h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Move money between bank accounts.
              </p>

              <div className="mt-5 flex items-center gap-2 text-sm font-medium text-accent-foreground">
                Make a transfer
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

          </div>
        </section>

        {/* Account management */}
        <section
          aria-labelledby="account-management-title"
          className="mt-12"
        >
          <div className="mb-5">
            <h2
              id="account-management-title"
              className="text-xl font-semibold tracking-tight"
            >
              Account management
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              View and manage your banking accounts.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card text-card-foreground">

            {/* View accounts */}
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-center gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <Wallet className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-semibold">
                    My accounts
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    View your existing bank accounts.
                  </p>
                </div>
              </div>

              <Button asChild variant="outline">
                <Link to="/accounts">
                  View accounts
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="border-t border-border" />

            {/* Individual account */}
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-center gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                  <UserRound className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-semibold">
                    Individual account
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Apply for an account in your name.
                  </p>
                </div>
              </div>

              <Button asChild variant="outline">
                <Link to="/accounts/personal/apply">
                  Apply now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="border-t border-border" />

            {/* Joint account */}
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-center gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                  <Users className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-semibold">
                    Joint account
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Apply for an account with another person.
                  </p>
                </div>
              </div>

              <Button asChild variant="outline">
                <Link to="/accounts/joint/apply">
                  Apply now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

          </div>
        </section>

      </section>
    </main>
  );
}

export default Dashboard;
