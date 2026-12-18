
import { useAuth } from "@/context/auth";
import { useEffect, useState } from "react";

interface Account {
  id: number;
  userId: number;
  balance: number;
  status: string;
}

function ViewMyAccounts() {
  const { authenticatedFetch } = useAuth();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // Retrieve authenticated user's accounts
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await authenticatedFetch(
          "/api/v1/accounts",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        const data: Account[] = await response.json();
        setAccounts(data);

      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    void fetchAccounts();
  }, [authenticatedFetch]);

  // Calculate total balance
  const totalBalance = accounts.reduce(
    (total, account) => total + account.balance,
    0
  );

  // Format currency
  const formatCurrency = (amount: number) =>
    amount.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });

  // Loading state
  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="flex items-center justify-center gap-3 py-20 text-muted-foreground">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          Loading your accounts...
        </div>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
          Unable to load accounts. {error}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">

      {/* Page heading */}
      <section className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          My Accounts
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          View and manage your personal and joint bank accounts.
        </p>
      </section>

      {/* Account summary */}
      <section className="mb-8 grid gap-4 sm:grid-cols-2">

        {/* Total balance */}
        <div className="rounded-2xl border border-border bg-card p-6 text-card-foreground">
          <p className="text-sm font-medium text-muted-foreground">
            Total Balance
          </p>

          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
            {formatCurrency(totalBalance)}
          </p>

          <p className="mt-2 text-xs text-muted-foreground">
            Combined balance across all accounts
          </p>
        </div>

        {/* Total accounts */}
        <div className="rounded-2xl border border-border bg-card p-6 text-card-foreground">
          <p className="text-sm font-medium text-muted-foreground">
            Total Accounts
          </p>

          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
            {accounts.length}
          </p>

          <p className="mt-2 text-xs text-muted-foreground">
            Personal and joint accounts
          </p>
        </div>

      </section>

      {/* Accounts table */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card text-card-foreground">

        <div className="border-b border-border px-6 py-5">
          <h2 className="text-lg font-semibold tracking-tight">
            Account Overview
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            A summary of all your available bank accounts.
          </p>
        </div>

        {accounts.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <h3 className="font-semibold">
              No accounts found
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              You currently have no accounts available.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-medium">
                    Account ID
                  </th>

                  <th className="px-6 py-4 font-medium">
                    User ID
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Balance
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {accounts.map((account) => (
                  <tr
                    key={account.id}
                    className="transition-colors hover:bg-muted/40"
                  >
                    <td className="px-6 py-4 font-medium">
                      #{account.id}
                    </td>

                    <td className="px-6 py-4 text-muted-foreground">
                      {account.userId}
                    </td>

                    <td className="px-6 py-4 font-semibold tabular-nums">
                      {formatCurrency(account.balance)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                          account.status === "APPROVED"
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {account.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        <div className="border-t border-border px-6 py-4">
          <p className="text-xs text-muted-foreground">
            Showing {accounts.length} account(s).
          </p>
        </div>

      </section>

    </main>
  );
}

export default ViewMyAccounts;
