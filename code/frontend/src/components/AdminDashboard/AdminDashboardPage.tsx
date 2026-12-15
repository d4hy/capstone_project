import {useCallback, useEffect, useState} from 'react';

import AdminAllAccounts from "@/components/AdminDashboard/Admin sub-components/AdminAllAccounts.tsx";
import type {Account} from "@/components/AdminDashboard/Admin sub-components/AdminSingleAccount.tsx";
import {Button} from "@/components/ui/button.tsx";

function AdminDashboard() {

    // NOTE: we will have to change the url to whatever DB we end up using
    const DB_URL = "http://localhost:8080/";

    // I'm hardcoding it for now
    const username = "Lukas";
    const password = "Revature";

    const [allAccounts, setAllAccounts] = useState<Account[]>([]);
    const getAllAccounts = useCallback(async() => {
        const response = await fetch(DB_URL + "api/v1/accounts", {
            method: 'GET',
            headers: {
                'Authorization': `Basic ${btoa(`${username}:${password}`)}`
            }
        });
        if (!response.ok) throw new Error('Could not load accounts.');
        return response.json() as Promise<Account[]>;
    }, [DB_URL, username, password]);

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
