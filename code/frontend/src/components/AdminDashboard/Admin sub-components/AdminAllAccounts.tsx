import AdminSingleAccount, {type Account} from "@/components/AdminDashboard/Admin sub-components/AdminSingleAccount.tsx";

type AdminOpenAccountsProps = {
    allAccounts: Account[];
};

function AdminAllAccounts({allAccounts}: AdminOpenAccountsProps) {

    return (
        <section className="rounded-xl border text-card-foreground p-6">
            <h1 className="text-xl font-semibold">All Accounts</h1>
            <ul className="h-140 w-full overflow-y-auto mt-4 space-y-3 snap-y">
                {allAccounts.length === 0 ? (
                    <li className="snap-start">No accounts to display.</li>
                ) : allAccounts.map((account) => (
                    <AdminSingleAccount key={account.id} account={account}/>
                ))}
            </ul>

        </section>
    );
}

export default AdminAllAccounts;