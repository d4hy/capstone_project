import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/auth";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  Wallet,
} from "lucide-react";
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

function WithdrawForm() {
  const { authenticatedFetch } = useAuth();

  const accountIdRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [accountNumber, setAccountNumber] = useState<number | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    accountIdRef.current?.focus();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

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

    if (
      !accountId ||
      !Number.isInteger(numericAccountId) ||
      numericAccountId <= 0
    ) {
      setError("Please enter a valid account ID.");
      return;
    }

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
      const response = await authenticatedFetch(
        `/api/v1/accounts/${numericAccountId}/withdraw?amount=${numericAmount}`,
        {
          method: "PATCH",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error("Withdraw failed:", data);
        setError(data.detail || data.title || "Withdrawal failed.");
        return;
      }

      setAccountNumber(data.id);
      setBalance(data.balance);

      setSuccess(true);
      setAmount("");
      setAccountId("");
      setError("");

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
    <main className="min-h-screen">
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">

        {/* Page heading */}
        <div className="mb-10">
          <p className="mb-3 text-sm font-medium text-accent-foreground">
            CAPSTONE BANK
          </p>

          <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] leading-tight font-semibold tracking-[-0.055em]">
            Make a withdrawal.
          </h1>

          <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Withdraw money from your bank account quickly and securely.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_0.8fr] lg:gap-12">

          {/* Withdrawal form */}
          <section className="rounded-2xl border border-border bg-card p-6 text-card-foreground sm:p-8">

            {success ? (
              /* Success state */
              <div
                className="py-10 text-center"
                role="status"
                aria-live="polite"
              >
                <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-accent text-accent-foreground">
                  <CheckCircle className="h-9 w-9" />
                </div>

                <h2 className="text-2xl font-semibold tracking-tight">
                  Withdrawal successful!
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Your withdrawal from account #{accountNumber} has been
                  completed successfully.
                </p>

                <div className="mt-8 rounded-2xl border border-border bg-background p-6">
                  <p className="text-sm text-muted-foreground">
                    Updated account balance
                  </p>

                  <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
                    $
                    {balance?.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>

                <p className="mt-5 text-sm text-muted-foreground">
                  You can make another withdrawal whenever you're ready.
                </p>
              </div>
            ) : (
              <>
                <div className="mb-7 flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <ArrowUpRight className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">
                      Withdrawal details
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Enter your account and withdrawal amount.
                    </p>
                  </div>
                </div>

                <form
                  className="space-y-5"
                  onSubmit={handleWithdraw}
                  aria-busy={loading}
                >
                  <fieldset
                    className="space-y-5"
                    disabled={loading}
                  >
                    {/* Account ID */}
                    <div>
                      <Label
                        htmlFor="accountId"
                        className="mb-2 block"
                      >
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
                        placeholder="Enter your account ID"
                        className="h-12 rounded-xl"
                      />
                    </div>

                    {/* Withdrawal amount */}
                    <div>
                      <Label
                        htmlFor="amount"
                        className="mb-2 block"
                      >
                        Withdrawal amount ($)
                      </Label>

                      <Input
                        id="amount"
                        name="amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={amount}
                        onChange={(e) => handleAmountChange(e.target.value)}
                        required
                        placeholder="0.00"
                        aria-invalid={!!error}
                        aria-describedby={error ? "withdraw-error" : undefined}
                        className="h-12 rounded-xl"
                      />

                      <p className="mt-2 text-xs text-muted-foreground">
                        Enter an amount with up to two decimal places.
                      </p>
                    </div>
                  </fieldset>

                  {/* Withdrawal preview */}
                  <div className="rounded-2xl border border-border bg-background p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-muted-foreground">
                        Total withdrawal
                      </span>

                      <span className="text-xl font-semibold tabular-nums">
                        $
                        {!error && amount
                          ? Number(amount).toFixed(2)
                          : "0.00"}
                      </span>
                    </div>
                  </div>

                  {/* Error message */}
                  {error && (
                    <p
                      id="withdraw-error"
                      className="text-sm text-destructive"
                      role="alert"
                    >
                      {error}
                    </p>
                  )}

                  {/* Submit */}
                  <Button
                    type="submit"
                    size="lg"
                    className="h-12 w-full rounded-xl text-base"
                    disabled={
                      loading ||
                      !!error ||
                      !amount ||
                      !accountId
                    }
                  >
                    {loading ? (
                      "Processing withdrawal..."
                    ) : (
                      <>
                        Confirm withdrawal
                        <ArrowRight
                          className="ml-2 h-4 w-4"
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </Button>
                </form>
              </>
            )}
          </section>

          {/* Information panel */}
          <aside className="relative isolate overflow-hidden rounded-4xl bg-featured px-6 py-8 text-featured-foreground sm:px-8 sm:py-10">

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-32 -right-24 -z-10 h-80 w-80 rounded-full border border-current opacity-15"
            />

            <div className="mb-6 grid h-12 w-12 place-items-center rounded-xl bg-featured-foreground/10">
              <Wallet className="h-6 w-6" />
            </div>

            <h2 className="text-2xl font-semibold tracking-tight">
              Your money, your way.
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-featured-foreground/80">
              Access your money whenever you need it. Manage your
              funds and keep track of your banking activities with
              Capstone Bank.
            </p>

            <div className="mt-8 rounded-2xl border border-featured-foreground/10 bg-featured-foreground/5 p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-featured-foreground/10">
                  <CheckCircle className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Secure transactions
                  </p>

                  <p className="mt-1 text-xs text-featured-foreground/75">
                    Authenticated banking requests
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-featured-foreground/10 bg-featured-foreground/5 p-5">
              <p className="text-sm font-semibold">
                Need to manage your accounts?
              </p>

              <p className="mt-2 text-xs leading-relaxed text-featured-foreground/75">
                View your existing accounts and manage your banking
                activities from your dashboard.
              </p>

              <Button
                asChild
                variant="secondary"
                className="mt-5 w-full rounded-xl"
              >
                <a href="/accounts">
                  View my accounts
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </div>

          </aside>
        </div>
      </section>
    </main>
  );
}

export default WithdrawForm;
