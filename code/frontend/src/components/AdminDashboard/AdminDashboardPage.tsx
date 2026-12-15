import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '@/context/auth';

import AdminAllAccounts from "@/components/AdminDashboard/Admin sub-components/AdminAllAccounts.tsx";
import type {Account} from "@/components/AdminDashboard/Admin sub-components/AdminSingleAccount.tsx";
import {Button} from "@/components/ui/button.tsx";

function AdminDashboard() {

    const { authenticatedFetch } = useAuth();
    const [refresh, setRefresh] = useState(0);
    const [allAccounts, setAllAccounts] = useState<Account[] | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        async function loadAccounts() {
            try {
                const response = await authenticatedFetch('/api/v1/accounts', { signal });
                if (!response.ok) throw new Error('Accounts unavailable');
                const data = await response.json();
                if (!Array.isArray(data)) throw new Error('Invalid accounts');
                if (!signal.aborted) setAllAccounts(data);
            } catch {
                if (!signal.aborted) setError(true);
            }
        }
        void loadAccounts();
        return () => controller.abort();
    }, [authenticatedFetch, refresh]);

    return (
        <main className="mx-auto max-w-none px-6 py-12">
            <section className="rounded-xl border bg-card p-6">
                <h1 className="text-2xl font-semibold">Admin Dashboard</h1>

                <Button asChild className="my-4">
                    <Link to="/admin/employees/register">Create an employee account</Link>
                </Button>
                {error ? <p role="alert">Could not load accounts.</p> :
                    allAccounts ? <AdminAllAccounts allAccounts={allAccounts}/> : <p role="status">Loading accounts...</p>}
                <Button size="lg" className="w-full" disabled={!allAccounts && !error} onClick={() => {
                    setError(false);
                    setAllAccounts(null);
                    setRefresh(value => value + 1);
                }}>Refresh</Button>
            </section>
        </main>
    );
}

export default AdminDashboard;
