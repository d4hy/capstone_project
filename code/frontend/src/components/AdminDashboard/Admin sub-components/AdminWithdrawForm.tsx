
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";


import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth";
import { CheckCircle } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";


/**
 * ## Withdraw Component
 *
 * Allows authenticated users to withdraw money into their accounts.
 * The component validates the amount, sends a PATCH request to the
 * backend, and displays the updated account balance upon success.
 *
 * State variables:
 * - **amount**: User-entered withdraw amount.
 * - **error**: Input validation error message.
 * - **success**: Controls the success screen.
 * - **accountNumber**: Account ID returned by the backend.
 * - **balance**: Updated account balance.
 *
 * **useRef**: Automatically focuses the amount input.
 * **useEffect**: Handles initial focus and timer cleanup.
 */

function AdminWithdrawForm({selectedAccountId}: {selectedAccountId: number}) {
  // Get authenticatedFetch from authentication context
  const { authenticatedFetch } = useAuth();


  const amountRef = useRef<HTMLInputElement>(null);
  const accountIdRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState(String(selectedAccountId));
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [accountNumber, setAccountNumber] = useState<number | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Focus Account ID when component loads
  useEffect(() => {
    accountIdRef.current?.focus();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setAccountId(String(selectedAccountId));
  }, [selectedAccountId]);

  // Validate withdrawal amount while typing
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

  async function handleWithdraw(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const numericAmount = Number(amount);
    const numericAccountId = Number(accountId);

    // Validate Account ID
    if (
      !accountId ||
      !Number.isInteger(numericAccountId) ||
      numericAccountId <= 0
    ) {
      setError("Please enter a valid account ID.");
      return;
    }

    // Validate withdrawal amount
    if (
      !amount ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      Math.round(numericAmount * 100) !== numericAmount * 100
    ) {
      setError("Please enter a valid withdrawal amount.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Send authenticated withdrawal request
      const response = await authenticatedFetch(
        `/api/v1/accounts/${numericAccountId}/withdraw?amount=${numericAmount}`,
        {
          method: "PATCH",
        }
      );

      const data = await response.json();

      // Handle unsuccessful response
      if (!response.ok) {
        console.error("Withdraw failed:", data);
        setError(data.detail || data.title || "Withdrawal failed.");
        return;
      }

      // Store updated account information
      setAccountNumber(data.id);
      setBalance(data.balance);

      // Display success message
      setSuccess(true);
      setAmount("");
      setAccountId("");
      setError("");

      // Return to form after 6.7 seconds
      timeoutRef.current = setTimeout(() => {
        setSuccess(false);
        accountIdRef.current?.focus();
      }, 6700);

    } catch (error) {
      console.error("Error processing withdrawal:", error);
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
      <section className="rounded-xl border border-border bg-card p-6 text-card-foreground">

        {success ? (
          // Withdrawal success message
          <div className="py-8 text-center">
            <CheckCircle className="mx-auto mb-3 h-12 w-12 text-green-600" />

            <h2 className="text-2xl font-semibold text-green-600">
              Withdrawal Successful!
            </h2>

            <p className="mt-3 text-sm text-muted-foreground">
              Account #{accountNumber} withdrawal completed successfully.
            </p>

            <p className="mt-2 text-lg font-semibold">
              New Balance: $
              {balance?.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
        ) : (
          // Withdrawal form
          <>
            <h2 className="text-2xl font-semibold">
              Make a Withdrawal
            </h2>

            <form
              className="mt-6 space-y-4"
              onSubmit={handleWithdraw}
              aria-busy={loading}
            >
              <fieldset className="space-y-4" disabled={loading}>

                {/* Account ID */}
                <div>
                  <Label htmlFor="accountId" className="mb-2 block">
                    Account ID
                  </Label>

                  <Input
                    ref={accountIdRef}
                    id="accountId"
                    name="accountId"
                    type="number"
                    min="1"
                    step="1"
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    required
                    placeholder="Enter account ID"
                  />
                </div>

                {/* Withdrawal Amount */}
                <div>
                  <Label htmlFor="amount" className="mb-2 block">
                    Withdrawal Amount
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
                    placeholder="Enter withdrawal amount"
                    aria-invalid={!!error}
                    aria-describedby={error ? "amount-error" : undefined}
                  />
                </div>

              </fieldset>

              {/* Withdrawal amount preview */}
              <p className="text-sm font-medium">
                Withdrawal amount: $
                {!error && amount
                  ? Number(amount).toFixed(2)
                  : "0.00"}
              </p>

              {/* Error message */}
              {error && (
                <p
                  id="amount-error"
                  className="text-sm text-destructive"
                  role="alert"
                >
                  {error}
                </p>
              )}

              {/* Submit button */}
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={loading || !!error || !amount || !accountId}
              >
                {loading ? "Processing..." : "Withdraw"}
              </Button>

            </form>
          </>
        )}

      </section>
    </main>
  );
}

export default AdminWithdrawForm;
