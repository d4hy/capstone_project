import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/auth';
import {getPendingApplications, reviewApplication} from '@/lib/accountReview';
import type { Account } from '@/lib/accountSearch';
import { searchCustomers, getCustomerFullName, type Customer} from '@/lib/customerSearch';

function CustomerAccountList({ customerId }: { customerId: number }) {
    const { authenticatedFetch } = useAuth();
    const [accounts, setAccounts] = useState<Account[] | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        async function loadAccounts() {
            try {
                const response = await authenticatedFetch(`/api/v1/customers/${customerId}/accounts`, { signal });
                if (!response.ok) throw new Error(`Unable to retrieve accounts. HTTP ${response.status}`);

                const customerAccounts: Account[] = await response.json();
                if (!signal.aborted) {
                    setAccounts(customerAccounts);
                    setError('');
                }
            } catch (err) {
                if (!signal.aborted) {
                    setError(err instanceof Error ? err.message : 'Unable to load customer accounts.');
                }
            }
        }

        void loadAccounts();
        return () => controller.abort();
    }, [authenticatedFetch, customerId]);

    if (error) return <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>;
    if (!accounts) return <p role="status" className="mt-4 text-sm text-muted-foreground">Loading customer accounts...</p>;
    if (accounts.length === 0) return <p className="mt-4 text-sm text-muted-foreground">This customer has no bank accounts.</p>;

    return (
        <div className="mt-5 overflow-x-auto rounded-lg border">
            <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-muted-foreground">
                    <tr>
                        <th scope="col" className="px-4 py-3 font-medium">Account ID</th>
                        <th scope="col" className="px-4 py-3 font-medium">Balance</th>
                        <th scope="col" className="px-4 py-3 font-medium">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {accounts.map(account => (
                        <tr key={account.id}>
                            <td className="px-4 py-3 font-medium">#{account.id}</td>
                            <td className="px-4 py-3 tabular-nums">
                                {account.balance.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                            </td>
                            <td className="px-4 py-3">
                                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                    account.status === 'APPROVED' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                                }`}>
                                    {account.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function EmployeeDashboardPage() {
    const { authenticatedFetch } = useAuth();

    // Pending applications
    const [pendingApplications, setPendingApplications] = useState<Account[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    // Customer search
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [customerSearch, setCustomerSearch] = useState('');
    const [customerLoading, setCustomerLoading] = useState(true);
    const [customerError, setCustomerError] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [customerAccountsVersion, setCustomerAccountsVersion] = useState(0);

    // Filter with the search bar
    const filteredCustomers = customerSearch.trim() ? searchCustomers(customers, customerSearch): [];

    // Retrieve all pending account applications
    const loadApplications = useCallback(() => {
        return getPendingApplications(authenticatedFetch)
            .then(setPendingApplications)
            .catch(err => {
                setError(
                    err instanceof Error ? err.message : 'Unable to load pending applications.'
                );
            })
            .finally(() => setLoading(false));
    }, [authenticatedFetch]);

    // Retrieve customers from the backend
    const loadCustomers = useCallback(() => {
        return authenticatedFetch('/api/v1/customers', { method: 'GET' })
            .then(async response => {
                if (!response.ok) {
                    throw new Error(`Unable to retrieve customers. HTTP ${response.status}`);
                }

                const customerData: Customer[] = await response.json();
                setCustomers(customerData);
            })
            .catch(err => {
                setCustomerError(
                    err instanceof Error ? err.message : 'Unable to load customers.'
                );
            })
            .finally(() => setCustomerLoading(false));
    }, [authenticatedFetch]);

    // Approve or deny applications
    const handleReview = async (accountId: number, approve: boolean) => {
        setProcessingId(accountId);
        setError('');
        setMessage('');

        try {
            await reviewApplication(authenticatedFetch, accountId, approve);

            setCustomerAccountsVersion(version => version + 1);

            setMessage(
                `Application for account #${accountId} has been ${ approve ? 'approved' : 'denied'}.`
            );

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

    // Load dashboard data when the dashboard opens
    useEffect(() => {
        void loadApplications();
        void loadCustomers();
    }, [loadApplications, loadCustomers]);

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
                        Search for a customer by ID, name, username, or email.
                    </p>

                    <div className="mt-4">
                        <input
                            type="text"
                            value={customerSearch}
                            onChange={(event) =>
                                setCustomerSearch(event.target.value)
                            }
                            placeholder="Search customers..."
                            className="w-full rounded-lg border bg-background px-4 py-2"
                        />
                    </div>

                    {/* Customer Search Results */}
                    <div className="mt-4 space-y-2">
                        {customerLoading ? (
                            <p className="rounded-lg border bg-background p-4 text-sm text-muted-foreground">
                                Loading customers...
                            </p>
                        ) : customerError ? (
                            <p className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800">
                                {customerError}
                            </p>
                        ) : customerSearch.trim() === '' ? (
                            <p className="text-sm text-muted-foreground">
                                Enter a search term to find a customer.
                            </p>
                        ) : filteredCustomers.length === 0 ? (
                            <p className="rounded-lg border bg-background p-4 text-sm text-muted-foreground">
                                No customers match your search.
                            </p>
                        ) : (
                            filteredCustomers.map((customer) => (
                                <button
                                    key={customer.id}
                                    type="button"
                                    onClick={() => setSelectedCustomer(customer)}
                                    className="w-full rounded-lg border bg-background p-4 text-left transition hover:bg-accent"
                                >
                                    <p className="font-semibold">
                                        {getCustomerFullName(customer)}
                                    </p>

                                    <p className="text-sm text-muted-foreground">
                                        Customer ID: {customer.id}
                                    </p>

                                    <p className="text-sm text-muted-foreground">
                                        Username: {customer.username}
                                    </p>

                                    <p className="text-sm text-muted-foreground">
                                        Email: {customer.email}
                                    </p>
                                </button>
                            ))
                        )}
                    </div>
                </section>

                {/* Customer Accounts */}
                <section className="mt-6 rounded-xl border text-card-foreground p-6">
                    <h2 className="text-xl font-semibold">
                        Customer Accounts
                    </h2>

                    {selectedCustomer ? (
                        <div className="mt-4 rounded-lg border bg-background p-4">
                            <div className="flex items-center justify-between gap-3">
                                <h3 className="font-semibold">
                                    {getCustomerFullName(selectedCustomer)}
                                </h3>

                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setCustomerAccountsVersion(version => version + 1)}
                                        className="rounded-lg border px-3 py-1 text-sm"
                                    >
                                        Refresh accounts
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedCustomer(null)}
                                        className="rounded-lg border px-3 py-1 text-sm"
                                    >
                                        Clear
                                    </button>
                                </div>
                            </div>

                            <div className="mt-3 space-y-2 text-sm">
                                <p>
                                    <span className="font-medium">Customer ID:</span>{' '}
                                    {selectedCustomer.id}
                                </p>

                                <p>
                                    <span className="font-medium">Username:</span>{' '}
                                    {selectedCustomer.username}
                                </p>

                                <p>
                                    <span className="font-medium">First Name:</span>{' '}
                                    {selectedCustomer.firstName}
                                </p>

                                <p>
                                    <span className="font-medium">Last Name:</span>{' '}
                                    {selectedCustomer.lastName}
                                </p>

                                <p>
                                    <span className="font-medium">Email:</span>{' '}
                                    {selectedCustomer.email}
                                </p>

                                <p>
                                    <span className="font-medium">Role:</span>{' '}
                                    {selectedCustomer.role}
                                </p>
                            </div>

                            <CustomerAccountList
                                key={`${selectedCustomer.id}:${customerAccountsVersion}`}
                                customerId={selectedCustomer.id}
                            />
                        </div>
                    ) : (
                        <p className="mt-4 rounded-lg border bg-background p-4 text-sm text-muted-foreground">
                            No customer selected. Search for and select a customer above.
                        </p>
                    )}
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
