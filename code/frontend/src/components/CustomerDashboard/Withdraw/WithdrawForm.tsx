
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { BASE_URL } from "@/config/api";

import { Input } from "@/components/ui/input";
import { CheckCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "../Dashboard/Dashboard";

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
 * **useEffect**: Handles initial focus and real-time validation.
 */
function WithdrawForm() {
  const amountRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [accountNumber, setAccountNumber] = useState<number | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const accountId = 4;
  const username = "emma";
  const password = "PostmanBank123!";

  // Focus amount input when component loads
  useEffect(() => {
    amountRef.current?.focus();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Validate amount while user types
  useEffect(() => {
    const numericAmount = Number(amount);

    if (amount === "") {
      setError("");
    } else if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Amount must be greater than zero.");
    } else if (
      // handle floating-point precision max TWO decimal values. e.g., 0.1 is valid
      Math.abs(numericAmount * 100 - Math.round(numericAmount * 100)) > 0.000001
    ) {
      setError("Maximum two decimal places allowed.");
    } else {
      setError("");
    }
  }, [amount]);

  async function handleWithdraw(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const numericAmount = Number(amount);

    // Validate before submitting
    if (
      !amount ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      Math.round(numericAmount * 100) !== numericAmount * 100
    ) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${BASE_URL}/accounts/${accountId}/withdraw?amount=${numericAmount}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Basic ${btoa(`${username}:${password}`)}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error("Withdraw failed:", data);
        alert(data.detail || data.title || "Withdraw failed.");
        return;
      }

      // Store updated account information
      setAccountNumber(data.id);
      setBalance(data.balance);

      // Display success screen
      setSuccess(true);
      setAmount("");
      setError("");

      // Return to initial form after 6.7 seconds
      timeoutRef.current = setTimeout(() => {
        setSuccess(false);
        amountRef.current?.focus();
      }, 6700);

    } catch (error) {
      console.error("Error processing withdraw:", error);
      alert("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <section className="rounded-xl border bg-card p-6 text-card-foreground">

        {success ?
        // temporarily hide the WITHDRAW form after a successful desposit and display the following message.
        (
          <div className="py-8 text-center">
            <CheckCircle className="mx-auto mb-3 h-12 w-12 text-green-600" />

            <h2 className="text-2xl font-semibold text-green-600">
              Withdraw Successful!
            </h2>

            <p className="mt-3 text-sm text-muted-foreground">
              Account Number: {accountNumber}
            </p>

            <p className="mt-2 text-lg font-semibold">
              New Balance: ${balance?.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </p>
          </div>
        )
        :
        
        // withdraw form
        (
          <>
            <h2 className="text-2xl font-semibold">
              Make a withdraw
            </h2>

            <form className="mt-6 space-y-4" onSubmit={handleWithdraw}>
              <div>
                <Label htmlFor="amount" className="mb-2 block">
                  Amount
                </Label>

                <Input
                  ref={amountRef}
                  id="amount"
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  placeholder="Enter amount"
                  aria-invalid={!!error}
                  aria-describedby={error ? "amount-error" : undefined}
                />
              </div>

              <p className="text-sm font-medium">
                Withdraw amount: ${!error && amount
                  ? Number(amount).toFixed(2)
                  : "0.00"}
              </p>

              {error && (
                <p
                  id="amount-error"
                  className="text-sm text-red-500"
                >
                  {error}
                </p>
              )}


              {/* disable button for any invalid user input */}
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={loading || !!error || !amount}
              >
                {loading ? "Processing..." : "withdraw"}
              </Button>
            </form>
          </>
        )}

      </section>
    </main>
  );
}

export default WithdrawForm;