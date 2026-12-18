import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/auth';
import {
    getPendingApplications,
    reviewApplication,
} from '@/lib/accountReview';

import type { Account } from '@/lib/accountSearch';

function EmployeeDashboardPage() {
    const [pendingApplications, setPendingApplications] = useState<Account[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const {authenticatedFetch} = useAuth();

    // Retrieve all pending account applications
    const loadApplications = useCallback(() => {
        return getPendingApplications(authenticatedFetch)
            .then(setPendingApplications)
            .catch(err => {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Unable to load pending applications.'
                );
            })
            .finally(() => setLoading(false));
    }, [authenticatedFetch]);

    // Approve or deny an application
    const handleReview = async (accountId: number, approve: boolean) => {
        setProcessingId(accountId);
        setError('');
        setMessage('');

        try {
            await reviewApplication(authenticatedFetch, accountId, approve);

            setMessage(
                `Application for account #${accountId} has been ${
                    approve ? 'approved' : 'denied'
                }.`
            );

            // Refresh the pending applications after reviewing
            setLoading(true);
            await loadApplications();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to review this application.'
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Load applications when the dashboard first opens
    useEffect(() => {
        void loadApplications();
    }, [loadApplications]);

    return (
        <main className="mx-auto max-w-none px-6 py-12">
            <section className="rounded-xl border bg-card p-6">
                <h1 className="text-2xl font-semibold">
                    Employee Dashboard
                </h1>

                {/* Customer Management */}
                <section className="mt-6 rounded-xl border text-card-foreground p-6">
                    <h2 className="text-xl font-semibold">
                        Customer Management
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Search for a customer using their customer ID.
                    </p>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                        <input
                            type="number"
                            placeholder="Enter Customer ID"
                            className="w-full rounded-lg border bg-background px-4 py-2"
                        />

                        <button
                            type="button"
                            className="rounded-lg bg-primary px-6 py-2 text-primary-foreground"
                        >
                            Search
                        </button>
                    </div>
                </section>

                {/* Customer Accounts */}
                <section className="mt-6 rounded-xl border text-card-foreground p-6">
                    <h2 className="text-xl font-semibold">
                        Customer Accounts
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Customer account information will appear here.
                    </p>

                    <div className="mt-4 rounded-lg border bg-background p-4">
                        <p className="text-muted-foreground text-sm">
                            No customer selected.
                        </p>
                    </div>
                </section>

                {/* Pending Applications */}
                <section className="mt-6 rounded-xl border text-card-foreground p-6">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-xl font-semibold">
                            Pending Applications
                        </h2>

                        <div className="flex items-center gap-3">
                            <span className="w-fit rounded-full bg-yellow-100 px-3 py-1 text-sm text-yellow-800">
                                {pendingApplications.length} Awaiting Review
                            </span>

                            <button
                                type="button"
                                onClick={() => {
                                    setLoading(true);
                                    setError('');
                                    void loadApplications();
                                }}
                                disabled={loading}
                                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
                            >
                                {loading ? 'Refreshing...' : 'Refresh'}
                            </button>
                        </div>
                    </div>

                    {/* Success message */}
                    {message && (
                        <div className="mt-4 rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-800">
                            {message}
                        </div>
                    )}

                    {/* Error message */}
                    {error && (
                        <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">
                            {error}
                        </div>
                    )}

                    {/* Application list */}
                    <div className="mt-4 space-y-4">
                        {loading ? (
                            <p className="rounded-lg border bg-background p-4 text-sm text-muted-foreground">
                                Loading pending applications...
                            </p>
                        ) : pendingApplications.length === 0 ? (
                            <p className="rounded-lg border bg-background p-4 text-sm text-muted-foreground">
                                There are currently no pending applications.
                            </p>
                        ) : (
                            pendingApplications.map((account) => (
                                <div
                                    key={account.id}
                                    className="rounded-lg border bg-background p-4"
                                >
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <h3 className="font-semibold">
                                                Account #{account.id}
                                            </h3>

                                            <p className="mt-1 text-sm text-muted-foreground">
                                                Customer ID: {account.userId}
                                            </p>

                                            <p className="text-sm text-muted-foreground">
                                                Balance: ${Number(account.balance).toFixed(2)}
                                            </p>

                                            <p className="text-sm text-muted-foreground">
                                                Status: {account.status}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap gap-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void handleReview(account.id, true)
                                                }
                                                disabled={processingId !== null}
                                                className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {processingId === account.id
                                                    ? 'Processing...'
                                                    : 'Approve'}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void handleReview(account.id, false)
                                                }
                                                disabled={processingId !== null}
                                                className="rounded-lg border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {processingId === account.id
                                                    ? 'Processing...'
                                                    : 'Deny'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </section>
        </main>
    );
}

export default EmployeeDashboardPage;
