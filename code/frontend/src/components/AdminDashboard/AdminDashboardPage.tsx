import {useCallback, useEffect, useRef, useState} from 'react';

import AdminAllAccounts from "@/components/AdminDashboard/Admin sub-components/AdminAllAccounts.tsx";
import type {Account, AdminAccountAction} from "@/components/AdminDashboard/Admin sub-components/AdminSingleAccount.tsx";
import {Button} from "@/components/ui/button.tsx";
import {useAuth} from '@/context/auth';
import {Link} from "react-router";
import {reviewApplication} from "@/lib/accountReview";

import AdminDepositForm from "@/components/AdminDashboard/Admin sub-components/AdminDepositForm";
import AdminCloseAccountForm from "@/components/AdminDashboard/Admin sub-components/AdminCloseAccountForm.tsx";
import AdminTransferFromAtoB from "@/components/AdminDashboard/Admin sub-components/AdminTansferFromAtoB.tsx";
import AdminWithdrawForm from "@/components/AdminDashboard/Admin sub-components/AdminWithdrawForm.tsx";
import {getCustomerFullName, type Customer} from "@/lib/customerSearch";

function AdminDashboard() {

    const { authenticatedFetch } = useAuth();



    const [allAccounts, setAllAccounts] = useState<Account[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [processingAccountId, setProcessingAccountId] = useState<number | null>(null);
    const [reviewResult, setReviewResult] = useState<{message: string; success: boolean; refreshError?: string} | null>(null);
    const getDashboardData = useCallback(async() => {
        const [accountsResponse, customersResponse] = await Promise.all([
            authenticatedFetch('/api/v1/accounts'),
            authenticatedFetch('/api/v1/customers'),
        ]);
        if (!accountsResponse.ok) throw new Error('Could not load accounts.');
        if (!customersResponse.ok) throw new Error('Could not load customers.');

        const accounts = await accountsResponse.json() as Omit<Account, 'primaryAccountHolder'>[];
        const customers = await customersResponse.json() as Customer[];
        const fullNameByCustomerId = new Map(customers.map(customer => [customer.id, getCustomerFullName(customer)]));

        return {
            accounts: accounts.map(account => ({
                ...account,
                primaryAccountHolder: fullNameByCustomerId.get(account.userId) ?? null,
            })),
            customers,
        };
    }, [authenticatedFetch]);

    useEffect(() => {
        let active = true;
        void getDashboardData()
            .then(({accounts, customers}) => {
                if (active) {
                    setAllAccounts(accounts);
                    setCustomers(customers);
                }
            })
            .catch(error => { if (active) console.error(error); });
        return () => { active = false; };
    }, [getDashboardData]);

    function refreshAccounts() {
        void getDashboardData().then(({accounts, customers}) => {
            setAllAccounts(accounts);
            setCustomers(customers);
        }).catch(console.error);
    }

    async function reviewPendingAccount(accountId: number, approve: boolean) {
        if (processingAccountId !== null) return;

        setProcessingAccountId(accountId);
        setReviewResult(null);

        try {
            await reviewApplication(authenticatedFetch, accountId, approve);
            const result: {message: string; success: boolean; refreshError?: string} = {
                message: `Application for account #${accountId} has been ${approve ? "approved" : "denied"}.`,
                success: true,
            };
            try {
                const {accounts, customers} = await getDashboardData();
                setAllAccounts(accounts);
                setCustomers(customers);
            } catch (refreshError) {
                console.error(refreshError);
                result.refreshError = "The account list could not be refreshed. Use Refresh to try again.";
            }
            setReviewResult(result);
            setPopupOpen(true);
        } catch (error) {
            setReviewResult({
                message: error instanceof Error ? error.message : "Unable to review this application.",
                success: false,
            });
            setPopupOpen(true);
        } finally {
            setProcessingAccountId(null);
        }
    }

    // handling popups
    const [popupType, setPopupType] = useState<AdminAccountAction | null>(null);
    const[popupOpen, setPopupOpen] = useState(false);
    const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);

    function openAccountAction(action: AdminAccountAction, accountId: number) {
        setPopupType(action);
        setSelectedAccountId(accountId);
        setPopupOpen(true);
    }

    function getRightPopup() {
        if (selectedAccountId === null) return null;

        if(popupType === "deposit") {
            return (<AdminDepositForm selectedAccountId={selectedAccountId}/>);
        }
        if(popupType === "withdraw") {
            return (<AdminWithdrawForm selectedAccountId={selectedAccountId}/>);
        }
        if(popupType === "transfer") {
            return (<AdminTransferFromAtoB selectedAccountId={selectedAccountId} accounts={allAccounts}/>);
        }
        if(popupType === "close") {
            return (<AdminCloseAccountForm selectedAccountId={selectedAccountId}/>);
        }

        return null;
    }


    useEffect(() => {
        if (!popupOpen) return;

        const dialog = dialogRef.current;
        const previousBodyOverflow = document.body.style.overflow;
        const previousRootOverflow = document.documentElement.style.overflow;
        if (dialog && !dialog.open) dialog.showModal();

        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousBodyOverflow;
            document.documentElement.style.overflow = previousRootOverflow;
            if (dialog?.open) dialog.close();
        };
    }, [popupOpen]);

    return (
        <main className="mx-auto max-w-none px-6 py-12 min-w-fit">
            <section className="rounded-xl border bg-card p-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
                    <Button size="lg" onClick={refreshAccounts}>Refresh</Button>
                </div>
                <AdminAllAccounts
                    allAccounts={allAccounts}
                    customers={customers}
                    openAccountAction={openAccountAction}
                    reviewPendingAccount={reviewPendingAccount}
                    processingAccountId={processingAccountId}
                />
                <section className="mt-6 rounded-xl border text-card-foreground p-6 min-w-fit">
                    <Link className="underline" to="/admin/employees/register">Register a new employee</Link>
                </section>
            </section>

            <dialog ref={dialogRef}
                    className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(90vw,32rem)] rounded-xl border  shadow-xl backdrop:bg-black/50"
                    onClose={() => {
                        setPopupOpen(false);
                        setReviewResult(null);
                        refreshAccounts();
                    }}
            >
                {reviewResult ? (
                    <section className="mx-auto max-w-lg px-6 py-6" role={reviewResult.success ? "status" : "alert"}>
                        <div className={`rounded-xl border p-6 text-center ${reviewResult.success ? "border-green-300 bg-green-50 text-green-800" : "border-red-300 bg-red-50 text-red-800"}`}>
                            <h2 className="text-2xl font-semibold">{reviewResult.success ? "Application Reviewed" : "Application Review Failed"}</h2>
                            <p className="mt-3 text-sm">{reviewResult.message}</p>
                            {reviewResult.refreshError && <p className="mt-3 text-sm">{reviewResult.refreshError}</p>}
                        </div>
                    </section>
                ) : getRightPopup()}
                <div className="flex justify-end mb-6 mr-6">
                    <Button onClick={() => dialogRef.current?.close()}>Exit</Button>
                </div>
            </dialog>
        </main>
    );
}

export default AdminDashboard;
