import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import { Input } from "@/components/ui/input";
import { CheckCircle } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import "./AdminDepositForm.css";
import { useAuth } from "@/context/auth";
import type {Account} from "@/components/AdminDashboard/Admin sub-components/AdminSingleAccount.tsx";

function AdminTansferFromAtoB({selectedAccountId, accounts}: {selectedAccountId: number; accounts: Account[]}) {

  const inputClass =
    'w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';

  // Get authenticatedFetch from authentication context
  const { authenticatedFetch } = useAuth();

  const amountRef = useRef<HTMLInputElement>(null);
  const accountIdRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [amount, setAmount] = useState("");
  const [destinationAccountId, setDestinationAccountId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // check to make sure the account is a valid
  const numericDestinationAccountId = Number(destinationAccountId);
  const destinationAccountIdIsValid = destinationAccountId !== "" && Number.isInteger(numericDestinationAccountId) && numericDestinationAccountId > 0;
  const destinationAccount = destinationAccountIdIsValid
      ? accounts.find(account => account.id === numericDestinationAccountId)
      : undefined;
  const destinationAccountIsSource = destinationAccountIdIsValid && numericDestinationAccountId === selectedAccountId;
  const destinationAccountIsClosed = destinationAccount?.status === "CLOSED";
  const destinationAccountWarning = !destinationAccountId
      ? ""
      : !destinationAccountIdIsValid
          ? "Enter a valid whole account ID."
          : destinationAccountIsSource
              ? "Choose a destination account different from the source account."
              : !destinationAccount
                  ? "No account exists with this ID."
                  : destinationAccountIsClosed
                      ? "This account is closed and cannot receive transfers."
                      : "";

  // Focus Account ID when component loads
  useEffect(() => {
    accountIdRef.current?.focus();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Validate the transfer amount while typing
  function handleAmountChange(value: string) {
    setAmount(value);
    const numericAmount = Number(value);

    if (!value) {
      setError("");
    } else if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Amount must be greater than zero.");
    } else if (
        Math.abs(numericAmount * 100 - Math.round(numericAmount * 100)) >
        0.000001
    ) {
      setError("Maximum two decimal places allowed.");
    } else {
      setError("");
    }
  }

  async function handleTransfer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const numericAmount = Number(amount);
    // Validate the destination account ID
    if (
        !destinationAccountId ||
        !destinationAccountIdIsValid
    ) {
      setError("Please enter a valid destination account ID.");
      return;
    }

    if (destinationAccountWarning) return;

    // Validate the transfer amount
    if (
        !amount ||
        !Number.isFinite(numericAmount) ||
        numericAmount <= 0 ||
        Math.round(numericAmount * 100) !== numericAmount * 100
    ) {
      setError("Please enter a valid transfer amount with up to two decimal places.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // The selected account is the source; the entered account is the destination.
      const response = await authenticatedFetch(
          `/api/v1/accounts/${selectedAccountId}/transfer?${new URLSearchParams({
            toAccountId: String(numericDestinationAccountId),
            amount: String(numericAmount),
          })}`,
          {
            method: "PATCH",
          }
      );

      // Handle unsuccessful response
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        console.error("Transfer failed:", data);
        setError(data?.detail || data?.title || "Transfer failed.");
        return;
      }

      // Display success message
      setSuccess(true);
      setError("");

      // Return to the form after 6.7 seconds
      timeoutRef.current = setTimeout(() => {
        setSuccess(false);
        setAmount("");
        setDestinationAccountId("");
        accountIdRef.current?.focus();
      }, 6700);

    } catch (error) {
      console.error("Error processing transfer:", error);
      setError(
          error instanceof Error
              ? error.message
              : "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }


  return (
    <main className="mx-auto max-w-lg px-6 py-6">
      <section className="rounded-xl border bg-card p-6 text-card-foreground">
        {success ? (
            // Transfer success message
            <div className="py-8 text-center">
              <CheckCircle className="mx-auto mb-3 h-12 w-12 text-green-600" />

              <h2 className="text-2xl font-semibold text-green-600">
                Transfer Successful!
              </h2>

              <p className="mt-3 text-sm text-muted-foreground">
                ${Number(amount).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })} transferred from Account #{selectedAccountId} to Account #{destinationAccountId}.
              </p>
            </div>
        ) : ( // Transfer Form
          <>
            <h2 className="text-2xl font-semibold">
              Make a transfer
            </h2>

            <form
              className="mt-6 space-y-4"
              onSubmit={handleTransfer}
              aria-busy={loading}
            >
              <fieldset className="space-y-4" disabled={loading}>
                <p className="text-sm font-medium">From Account #{selectedAccountId}</p>

                <div>
                  <Label
                    htmlFor="destinationAccountId"
                    className="mb-1.5 block text-sm font-medium"
                  >
                    Destination Account ID
                  </Label>

                  <Input
                    id="destinationAccountId"
                    name="destinationAccountId"
                    type="number"
                    min="1"
                    step="1"
                    value={destinationAccountId}
                    onChange={(e) => {
                      setDestinationAccountId(e.target.value);
                      setError("");
                    }}
                    required
                    placeholder="Enter Account Destination ID..."
                    aria-describedby={destinationAccountWarning ? "destination-account-warning" : error ? "transfer-error" : undefined}
                    className={inputClass}
                  />
                  {destinationAccountWarning && (
                    <p id="destination-account-warning" className="mt-1 text-sm text-destructive">
                      {destinationAccountWarning}
                    </p>
                  )}
                </div>

                <div>
                  <Label
                    htmlFor="amount"
                    className="mb-1.5 block text-sm font-medium"
                  >
                    Transfer Amount
                  </Label>

                  <Input
                    ref={amountRef}
                    id="amount"
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    required
                    placeholder="Enter amount"
                    aria-describedby={error ? "transfer-error" : undefined}
                    className={inputClass}
                  />
                </div>
              </fieldset>

              {error && (
                <p id="transfer-error" role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={loading || !!error || !amount || !destinationAccountId || !!destinationAccountWarning}
              >
                {loading ? "Processing..." : "Transfer"}
              </Button>

            </form>
          </>
        )}
      </section>
    </main>
  );
}

export default AdminTansferFromAtoB;