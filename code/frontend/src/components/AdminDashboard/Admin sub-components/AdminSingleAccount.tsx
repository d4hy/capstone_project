import {useCallback} from "react";
import {Button} from "@/components/ui/button.tsx";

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
    // Once again this is hard coded but we will need to get it from the logged in user
    const userRole = "ADMIN";

    const buttonPress = useCallback(() => {
        console.log("button pressed");
    }, []);

    function getButtons(userRole: string) {
        if(account.status == "APPROVED") {
            if(userRole == "ADMIN") {
                // show transaction buttons
                return (
                    <>
                        <Button size="sm" className="w-auto ml-auto" onClick={buttonPress}>Deposit</Button>
                        <Button size="sm" className="w-auto" onClick={buttonPress}>Withdraw</Button>
                        <Button size="sm" className="w-auto" onClick={buttonPress}>Transfer</Button>
                    </>
                );
            }
        }
        else if(account.status == "PENDING"){
            if(userRole == "ADMIN" || userRole == "EMPLOYEE"){
                // show approve or deny buttons
                return (
                    <>
                        <Button size="sm" className="w-auto ml-auto" onClick={buttonPress}>Approve</Button>
                        <Button size="sm" className="w-auto bg-red-500" onClick={buttonPress}>Deny</Button>
                    </>
                );
            }
        }
        else {
            return (<></>);
        }
    }

    return (
        <li className="rounded-lg border bg-background p-4 snap-start">
            <div className="flex items-center gap-4 m-2">
                <p className="font-medium">Account #{account.id}</p>
                {getButtons(userRole)}
            </div>
            <p>Customer ID: {account.userId}</p>
            <p>Balance: ${account.balance.toFixed(2)}</p>
            <p>Status: {account.status}</p>
        </li>
    );
}

export default AdminSingleAccount;