import { dashboardPath, useAuth } from '@/context/auth';
import { ArrowDownLeft, ArrowLeftRight, ArrowRight, Landmark, Wallet } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

const bankingFeatures = [
  {
    title: 'Apply for an account',
    description: 'Choose a personal account or apply for a joint account with another customer.',
    icon: Landmark,
  },
  {
    title: 'Check your balances',
    description: 'See your accounts, available balances, and the status of your applications.',
    icon: Wallet,
  },
  {
    title: 'Move your money',
    description: 'Deposit, withdraw, or transfer funds between eligible accounts.',
    icon: ArrowLeftRight,
  },
];

export function HomePage() {
  const { user } = useAuth();
  return (
    <main>
      <section aria-labelledby="home-title" className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.92fr] lg:gap-16 lg:py-24">
        <div>
          <h1 id="home-title" className="max-w-xl text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.02] font-semibold tracking-[-0.065em]">
            A simpler way to <span className="text-accent-foreground">bank online.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Apply for personal or joint accounts and manage your money in one place.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button asChild size="lg" className="h-12 rounded-xl px-5 text-base">
              <Link to={user ? dashboardPath[user.role] : "/register"}>
                {user ? 'Go to dashboard' : 'Create a customer account'}
                <ArrowRight className="w-4 h-4" data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
            <a href="#banking-features" className="text-sm font-medium text-muted-foreground hover:underline">
              Explore features
            </a>
          </div>
        </div>

        <figure className="relative isolate overflow-hidden rounded-4xl bg-featured px-6 py-8 text-featured-foreground sm:px-10 sm:py-10">
          {/* The empty div draws a decorative circle with its rounded border. */}
          <div aria-hidden="true" className="pointer-events-none absolute -top-42 -right-32 -z-10 w-96 h-96 rounded-full border border-current opacity-15" />
          <figcaption className="mb-5 flex items-center gap-2 text-sm font-medium text-featured-foreground/85">
            <span aria-hidden="true" className="w-2 h-2 rounded-full bg-current" />
            Sample account overview
          </figcaption>
          <dl className="rounded-2xl border border-featured-foreground/10 bg-featured-foreground/5 p-5 dark:border-featured-foreground/20 dark:bg-featured-foreground/10 sm:p-6">
            <dt className="text-sm text-featured-foreground/85">Available balance</dt>
            <dd className="mt-1 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">$2,450.00</dd>
          </dl>
          <ul aria-label="Sample transactions" className="mt-3 divide-y divide-border rounded-2xl bg-card px-4 text-card-foreground sm:px-5">
            <li className="flex items-center gap-3 py-3">
              <span className="grid w-9 h-9 shrink-0 items-center justify-items-center rounded-lg bg-accent text-accent-foreground">
                <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="flex-1 text-sm font-medium">Deposit</span>
              <span className="text-sm font-semibold tabular-nums text-accent-foreground">+$750.00</span>
            </li>
            <li className="flex items-center gap-3 py-3">
              <span className="grid w-9 h-9 shrink-0 items-center justify-items-center rounded-lg bg-muted text-muted-foreground">
                <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="flex-1 text-sm font-medium">Transfer</span>
              <span className="text-sm font-semibold tabular-nums">−$125.00</span>
            </li>
          </ul>
        </figure>
      </section>

      <section id="banking-features" aria-labelledby="features-title" className="border-t border-border bg-card text-card-foreground">
        <div className="container py-10 sm:py-14">
          <h2 id="features-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">Banking features</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {bankingFeatures.map(({ title, description, icon: Icon }) => (
              <li key={title} className="rounded-2xl border border-border p-5">
                <Icon className="mb-3 w-5 h-5 text-accent-foreground" aria-hidden="true" />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
