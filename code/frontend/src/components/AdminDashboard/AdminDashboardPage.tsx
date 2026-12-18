import {useCallback, useEffect, useState} from 'react';

import AdminAllAccounts from "@/components/AdminDashboard/Admin sub-components/AdminAllAccounts.tsx";
import type {Account} from "@/components/AdminDashboard/Admin sub-components/AdminSingleAccount.tsx";
import {Button} from "@/components/ui/button.tsx";
import {useAuth} from '@/context/auth';

function AdminDashboard() {

    const { authenticatedFetch } = useAuth();

    const [allAccounts, setAllAccounts] = useState<Account[]>([]);
    const getAllAccounts = useCallback(async() => {
        const response = await authenticatedFetch('/api/v1/accounts');
        if (!response.ok) throw new Error('Could not load accounts.');
        return response.json() as Promise<Account[]>;
    }, [authenticatedFetch]);

    useEffect(() => {
        let active = true;
        void getAllAccounts()
            .then(accounts => { if (active) setAllAccounts(accounts); })
            .catch(error => { if (active) console.error(error); });
        return () => { active = false; };
    }, [getAllAccounts]);

    function refreshAccounts() {
        void getAllAccounts().then(setAllAccounts).catch(console.error);
    }


    return (
        <main className="mx-auto max-w-none px-6 py-12">
            <section className="rounded-xl border bg-card p-6">
                <h1 className="text-2xl font-semibold">Admin Dashboard</h1>

                <AdminAllAccounts allAccounts={allAccounts}/>
                <Button size="lg" className="w-full" onClick={refreshAccounts}>Refresh</Button>
            </section>
        </main>
    );
}

export default AdminDashboard;
