export type Account = {
    id: number;
    userId: number;
    balance: number;
    status: string;
};

type AdminSingleAccountProps = {
    account: Account;
};

function AdminSingleAccount({account}: AdminSingleAccountProps) {
    return (
        <li className="rounded-lg border bg-background p-4">
            <p className="font-medium">Account #{account.id}</p>
            <p>Customer ID: {account.userId}</p>
            <p>Balance: ${account.balance.toFixed(2)}</p>
            <p>Status: {account.status}</p>
        </li>
    );
}

export default AdminSingleAccount;