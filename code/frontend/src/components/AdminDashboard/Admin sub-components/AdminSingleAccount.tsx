import {Button} from "@/components/ui/button.tsx";

export type Account = {
    id: number;
    userId: number;
    balance: number;
    status: string;
    primaryAccountHolder: string | null;
};

export type AdminAccountAction = "deposit" | "withdraw" | "transfer" | "close";
export type AdminAccountReview = (accountId: number, approve: boolean) => void;

type AdminSingleAccountProps = {
    account: Account;
    accountAction: (action: AdminAccountAction, accountId: number) => void;
    reviewPendingAccount: AdminAccountReview;
    processingAccountId: number | null;
};

function AdminSingleAccount({account, accountAction, reviewPendingAccount, processingAccountId}: AdminSingleAccountProps) {
    // We ended up not reusing this, so I'm just gonna keep this hard coded
    const userRole = "ADMIN";
    const isInactive = account.status === "CLOSED" || account.status === "DENIED";

    function getButtons(userRole: string) {
        if(account.status == "APPROVED") {
            if(userRole == "ADMIN") {
                // show transaction buttons
                return (
                    <>
                        <Button size="sm" className="w-auto ml-auto" onClick={() => accountAction("deposit", account.id)}>Deposit</Button>
                        <Button size="sm" className="w-auto" onClick={() => accountAction("withdraw", account.id)}>Withdraw</Button>
                        <Button size="sm" className="w-auto" onClick={() => accountAction("transfer", account.id)}>Transfer</Button>
                        <span
                            title={account.balance !== 0 ? "Accounts must have a $0.00 balance before it can be closed." : undefined}
                            className="inline-flex"
                        >
                            <Button size="sm" variant={account.balance === 0 ? "destructive" : "secondary"} className={`w-auto ${account.balance !== 0 ? "pointer-events-none" : ""}`} onClick={() => accountAction("close", account.id)} disabled={account.balance !== 0}>Close</Button>
                        </span>
                    </>
                );
            }
        }
        else if(account.status == "PENDING"){
            if(userRole == "ADMIN" || userRole == "EMPLOYEE"){
                // show approve or deny buttons
                return (
                    <>
                        <Button
                            size="sm"
                            className="w-auto ml-auto"
                            onClick={() => reviewPendingAccount(account.id, true)}
                            disabled={processingAccountId !== null}
                        >
                            {processingAccountId === account.id ? "Processing..." : "Approve"}
                        </Button>
                        <Button
                            size="sm"
                            variant="destructive"
                            className="w-auto"
                            onClick={() => reviewPendingAccount(account.id, false)}
                            disabled={processingAccountId !== null}
                        >
                            {processingAccountId === account.id ? "Processing..." : "Deny"}
                        </Button>
                    </>
                );
            }
        }
        else {
            return (<></>);
        }
    }

    return (
        <li className={`rounded-lg border p-4 snap-start w-7/8 min-w-fit ${isInactive ? "bg-muted text-muted-foreground opacity-60" : "bg-background"}`}>
            <div className="flex items-center gap-4">
                <p className="font-medium">Account #{account.id}</p>
                {getButtons(userRole)}
            </div>
            <section className={"m-2 border-y"}>
                <div className="flex justify-between w-70">
                    <p>Primary User:</p>
                    <p>{account.primaryAccountHolder ?? "Unknown"}</p>
                </div>
                <div className="flex justify-between w-70">
                    <p>User ID:</p>
                    <p>{account.userId ?? "Unknown"}</p>
                </div>
                <div className="flex justify-between w-70">
                    <p>Balance:</p>
                    <p>${account.balance.toFixed(2)}</p>
                </div>
                <div className="flex justify-between w-70">
                    <p>Status:</p>
                    <p>{account.status}</p>
                </div>
            </section>
        </li>
    );
}

export default AdminSingleAccount;