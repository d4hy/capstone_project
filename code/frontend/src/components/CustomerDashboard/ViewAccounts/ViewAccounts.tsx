
import { useAuth } from "@/context/auth";
import type { Account } from "@/lib/accountSearch";
import { useEffect, useState } from "react";

type AccountWithOwners = Account & { owners: string[] | null };

function ViewMyAccounts() {
  const { authenticatedFetch, user } = useAuth();

  const [accounts, setAccounts] = useState<AccountWithOwners[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // Retrieve authenticated user's accounts
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const fetchAccounts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await authenticatedFetch(
          "/api/v1/accounts",
          {
            method: "GET",
            signal,
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        const data: Account[] = await response.json();

        // The account DTO identifies the applicant. The owner lookup returns every holder.
        const accountsWithOwners = await Promise.all(data.map(async account => {
          try {
            const ownersResponse = await authenticatedFetch(`/api/v1/accounts/${account.id}`, { signal });
            if (!ownersResponse.ok) return { ...account, owners: null };

            const owners: string[] = await ownersResponse.json();
            return { ...account, owners: owners.length ? owners : null };
          } catch {
            // Keep the account visible if this owner lookup fails.
            return { ...account, owners: null };
          }
        }));

        if (!signal.aborted) setAccounts(accountsWithOwners);

      } catch (err) {
        if (!signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong"
          );
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    };

    void fetchAccounts();
    return () => controller.abort();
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
                    Account Type
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Account Holders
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

                    <td className="px-6 py-4">
                      {account.owners ? (
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          account.owners.length > 1
                            ? "bg-accent text-accent-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}>
                          {account.owners.length > 1 ? "Joint" : "Personal"}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Unavailable</span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      {account.owners ? (
                        <ul className="space-y-1">
                          {account.owners.map(owner => (
                            <li key={owner}>
                              {owner}
                              {owner === user?.username && <span className="ml-1 text-xs text-muted-foreground">(you)</span>}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-muted-foreground">Could not load holders</span>
                      )}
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
