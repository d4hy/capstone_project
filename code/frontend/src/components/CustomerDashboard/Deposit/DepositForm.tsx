
import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import "./DepositForm.css";

/**
 * ## Deposit Component
 *
 * Allows authenticated users to deposit money into their accounts.
 * The component validates the amount, sends a PATCH request to the
 * backend, and displays the updated account balance upon success.
 *
 * State variables:
 * - **amount**: User-entered deposit amount.
 * - **error**: Input validation error message.
 * - **success**: Controls the success screen.
 * - **accountNumber**: Account ID returned by the backend.
 * - **balance**: Updated account balance.
 *
 * **useRef**: Automatically focuses the amount input.  
 * **useEffect**: Handles initial focus and real-time validation.
 */
function DepositForm() {
  const amountRef = useRef<HTMLInputElement>(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [accountNumber, setAccountNumber] = useState("");
  const [balance, setBalance] = useState<number | null>(null);

  const accountId = 4;
  const username = "emma";
  const password = "PostmanBank123!";

  useEffect(() => {
    amountRef.current?.focus();
  }, []);

  // Listen for changes while typing
  useEffect(() => {
    const numericAmount = Number(amount);

    if (amount === "") {
      setError("");
    } else if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Amount must be greater than zero.");
    } else if (Math.round(numericAmount * 100) !== numericAmount * 100) {
      setError("Maximum two decimal places allowed.");
    } else {
      setError("");
    }
  }, [amount]);

  async function handleDeposit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const numericAmount = Number(amount);

    // Validate
    if (
      !amount ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      Math.round(numericAmount * 100) !== numericAmount * 100
    ) {
      return;
    }


    try {
      const response = await fetch(
        `http://localhost:8080/api/v1/accounts/${accountId}/deposit?amount=${numericAmount}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Basic ${btoa(`${username}:${password}`)}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error("Deposit failed:", data);
        alert(`${data.detail} ${data.title}`|| "Deposit failed.");
        return;
      }

      // Only show success AFTER backend confirms deposit
      console.log("Deposit successful:", data);


      setAccountNumber(data.id);
      setBalance(data.balance);


      setSuccess(true);
      setAmount("");
      setError("");

      // Reset form after 3 seconds
      setTimeout(() => {
        setSuccess(false);
        amountRef.current?.focus();
      }, 6700);

    } catch (error) {
      console.error("Error processing deposit:", error);
      alert("Unable to connect to the server.");
    }
  }

  const inputClass =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
  <main className="mx-auto max-w-lg px-6 py-12">
    <section className="rounded-xl border bg-card p-6 text-card-foreground">

      {success ? (
        <div className="py-8 text-center">
          <h2 className="text-2xl font-semibold text-green-600">
            Deposit Successful!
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
      ) : (
        <>
          <h2 className="text-2xl font-semibold">
            Make a Deposit
          </h2>

          <form className="mt-6 space-y-4" onSubmit={handleDeposit}>
            <div>
              <label
                htmlFor="amount"
                className="mb-1.5 block text-sm font-medium"
              >
                Amount
              </label>

              <input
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
                className={inputClass}
              />
            </div>

            <p>
              Deposit amount: ${!error && amount ? amount : "0.00"}
            </p>

            {error && (
              <p className="text-sm text-red-500">
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={!!error || !amount}
            >
              Deposit
            </Button>
          </form>
        </>
      )}

      </section>
    </main>
  );
}

export default DepositForm;

