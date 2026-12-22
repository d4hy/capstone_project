import {useState} from "react";
import AdminSingleAccount, {type Account, type AdminAccountAction, type AdminAccountReview} from "@/components/AdminDashboard/Admin sub-components/AdminSingleAccount.tsx";
import {searchCustomers, type Customer} from "@/lib/customerSearch";

type AdminAllAccountsProps = {
    allAccounts: Account[];
    customers: Customer[];
    accountAction: (action: AdminAccountAction, accountId: number) => void;
    reviewPendingAccount: AdminAccountReview;
    processingAccountId: number | null;
};

function AdminAllAccounts({allAccounts, customers, accountAction, reviewPendingAccount, processingAccountId}: AdminAllAccountsProps) {
    const [customerSearch, setCustomerSearch] = useState("");
    const searchTerm = customerSearch.trim().toLowerCase();
    const matchingCustomerIds = new Set(searchCustomers(customers, customerSearch).map(customer => customer.id));
    const filteredAccounts = searchTerm
        ? allAccounts.filter(account =>
            account.id.toString().includes(searchTerm) || matchingCustomerIds.has(account.userId)
        )
        : allAccounts;
    const pendingAccounts = filteredAccounts.filter(account => account.status === "PENDING");
    const accounts = filteredAccounts.filter(account => account.status === "APPROVED" || account.status === "CLOSED" || account.status === "DENIED");

    return (
        <>
            <section className="mt-6 rounded-xl border text-card-foreground p-6 min-w-fit">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center justify-center">
                    <h2 className="text-xl font-semibold absolute left-16">All Accounts</h2>
                    <input
                        type="text"
                        value={customerSearch}
                        onChange={event => setCustomerSearch(event.target.value)}
                        placeholder="Search accounts by account ID, customer ID, name, username, or email..."
                        className="w-full rounded-lg border bg-background px-4 py-2 sm:w-1/2"
                    />

                </div>
                <ul className="mt-4 space-y-4 overflow-y-auto max-h-140 snap-y flex flex-col items-center">
                    {accounts.length === 0 ? (
                        <li className="rounded-lg border bg-background p-4 text-sm text-muted-foreground snap-start">
                            {searchTerm ? "No open or closed accounts match your search." : "There are currently no open or closed accounts."}
                        </li>
                    ) : accounts.map(account => (
                        <AdminSingleAccount key={account.id} account={account} accountAction={accountAction} reviewPendingAccount={reviewPendingAccount} processingAccountId={processingAccountId}/>
                    ))}
                </ul>
            </section>

            <section className="mt-6 rounded-xl border text-card-foreground p-6 min-w-fit">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-xl font-semibold">Pending Accounts</h2>
                    <span className="w-fit rounded-full bg-yellow-100 px-3 py-1 text-sm text-yellow-800">
                        {pendingAccounts.length} Awaiting Review
                    </span>
                </div>
                <ul className="mt-4 space-y-4 overflow-y-auto max-h-140 snap-y flex flex-col items-center">
                    {pendingAccounts.length === 0 ? (
                        <li className="rounded-lg border bg-background p-4 text-sm text-muted-foreground snap-start">
                            {searchTerm ? "No pending accounts match your search." : "There are currently no pending accounts."}
                        </li>
                    ) : pendingAccounts.map(account => (
                        <AdminSingleAccount key={account.id} account={account} accountAction={accountAction} reviewPendingAccount={reviewPendingAccount} processingAccountId={processingAccountId}/>
                    ))}
                </ul>
            </section>
        </>
    );
}

export default AdminAllAccounts;