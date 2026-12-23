import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/auth';
import {
  filterAccountsByStatus,
  type Account,
} from '@/lib/accountSearch';
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle,
  Wallet,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { Link } from 'react-router';

function TransferForm() {
  const { authenticatedFetch } = useAuth();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState('');

  const [sourceAccountId, setSourceAccountId] = useState('');
  const [destinationAccountId, setDestinationAccountId] = useState('');
  const [amount, setAmount] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [transferDetails, setTransferDetails] = useState<{
    sourceId: number;
    destinationId: number;
    amount: number;
  } | null>(null);

  const submittingRef = useRef(false);

  // Only approved accounts can be used for transfers.
  const approvedAccounts = filterAccountsByStatus(
    accounts,
    'APPROVED'
  );

  const sourceAccount = approvedAccounts.find(
    account => String(account.id) === sourceAccountId
  );

  const formatCurrency = (value: number) =>
    value.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });

  // Load accounts from the backend.
  const loadAccounts = useCallback((signal?: AbortSignal) => {
    return authenticatedFetch('/api/v1/accounts', { signal })
      .then(async response => {
        if (!response.ok) {
          throw new Error('Could not load your accounts.');
        }

        const data: Account[] = await response.json();

        if (!signal?.aborted) {
          setAccounts(data);
          setAccountsError('');
        }
      })
      .catch(() => {
        if (!signal?.aborted) {
          setAccountsError(
            'Could not load your accounts. Refresh before making a transfer.'
          );
        }
      })
      .finally(() => {
        if (!signal?.aborted) {
          setAccountsLoading(false);
        }
      });
  }, [authenticatedFetch]);

  // Fetch accounts when the component mounts.
  useEffect(() => {
    const controller = new AbortController();

    void loadAccounts(controller.signal);

    return () => controller.abort();
  }, [loadAccounts]);

  // Refresh account information.
  async function refreshAccounts() {
    setAccountsLoading(true);
    await loadAccounts();
  }

  // Handle transfer submission.
  async function handleTransfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      submittingRef.current ||
      accountsLoading ||
      accountsError
    ) {
      return;
    }

    setError('');

    const destinationId = Number(destinationAccountId);
    const numericAmount = Number(amount);

    // Validate source account.
    if (!sourceAccount) {
      setError('Select one of your approved accounts.');
      return;
    }

    // Validate destination account.
    if (
      !Number.isSafeInteger(destinationId) ||
      destinationId <= 0
    ) {
      setError('Enter a valid destination account ID.');
      return;
    }

    // Prevent transferring to the same account.
    if (sourceAccount.id === destinationId) {
      setError(
        'Choose a destination account different from the source account.'
      );
      return;
    }

    // Validate transfer amount.
    if (
      !/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(amount) ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      setError(
        'Enter a positive amount with up to two decimal places.'
      );
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const query = new URLSearchParams({
        toAccountId: String(destinationId),
        amount,
      });

      const response = await authenticatedFetch(
        `/api/v1/accounts/${sourceAccount.id}/transfer?${query}`,
        { method: 'PATCH' }
      );

      if (!response.ok) {
        const problem = await response.json().catch(() => null);

        if (response.status < 500) {
          setError(
            problem?.detail ||
            problem?.title ||
            'Transfer failed.'
          );
          return;
        }

        throw new Error('The transfer outcome could not be confirmed.');
      }

      // The transfer endpoint returns an empty success response.
      setTransferDetails({
        sourceId: sourceAccount.id,
        destinationId,
        amount: numericAmount,
      });

      setSuccess(true);
      setAmount('');
      setDestinationAccountId('');

    } catch {
      // Do not automatically retry an uncertain transfer.
      setError(
        'Could not confirm the transfer. Check your refreshed balances before trying again.'
      );
    } finally {
      // Refresh account balances after the request.
      await refreshAccounts();

      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen">
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">

        {/* Page heading */}
        <div className="mb-10">
          <Link
            to="/dashboard"
            className="mb-5 inline-block text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Back to dashboard
          </Link>

          <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] leading-tight font-semibold tracking-[-0.055em]">
            Transfer money.
          </h1>

          <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Move money between accounts quickly and securely.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_0.8fr] lg:gap-12">

          {/* Transfer form */}
          <section className="rounded-2xl border border-border bg-card p-6 text-card-foreground sm:p-8">

            {success && transferDetails ? (

              /* Success screen */
              <div
                className="py-10 text-center"
                role="status"
                aria-live="polite"
              >
                <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-accent text-accent-foreground">
                  <CheckCircle className="h-9 w-9" />
                </div>

                <h2 className="text-2xl font-semibold tracking-tight">
                  Transfer successful!
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Your transfer has been completed successfully.
                </p>

                {/* Transfer details */}
                <div className="mt-8 rounded-2xl border border-border bg-background p-6 text-left">

                  <p className="text-sm text-muted-foreground">
                    Transfer amount
                  </p>

                  <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
                    {formatCurrency(transferDetails.amount)}
                  </p>

                  <div className="mt-6 space-y-4 border-t border-border pt-5">

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-muted-foreground">
                        From account
                      </span>

                      <span className="text-sm font-medium">
                        #{transferDetails.sourceId}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-muted-foreground">
                        To account
                      </span>

                      <span className="text-sm font-medium">
                        #{transferDetails.destinationId}
                      </span>
                    </div>

                  </div>
                </div>

                <p className="mt-5 text-sm text-muted-foreground">
                  Your account balances have been refreshed.
                </p>

                <Button
                  type="button"
                  className="mt-6 w-full"
                  onClick={() => {
                    setSuccess(false);
                    setTransferDetails(null);
                  }}
                >
                  Make another transfer
                </Button>
              </div>

            ) : (

              /* Transfer form */
              <>
                <div className="mb-7 flex items-center gap-3">

                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <ArrowLeftRight className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">
                      Transfer details
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Enter the accounts and transfer amount.
                    </p>
                  </div>

                </div>

                {/* Loading state */}
                {accountsLoading && (
                  <p
                    role="status"
                    className="mb-5 text-sm text-muted-foreground"
                  >
                    Loading your accounts...
                  </p>
                )}

                {/* Account loading error */}
                {accountsError && (
                  <div className="mb-5 space-y-3">
                    <p
                      role="alert"
                      className="text-sm text-destructive"
                    >
                      {accountsError}
                    </p>

                    <Button
                      type="button"
                      variant="outline"
                      disabled={accountsLoading || submitting}
                      onClick={() => void refreshAccounts()}
                    >
                      Refresh accounts
                    </Button>
                  </div>
                )}

                {/* No approved accounts */}
                {!accountsLoading &&
                  !accountsError &&
                  approvedAccounts.length === 0 && (
                    <p
                      role="status"
                      className="mb-5 text-sm text-muted-foreground"
                    >
                      You need an approved account to make a transfer.
                    </p>
                  )}

                <form
                  className="space-y-5"
                  onSubmit={handleTransfer}
                  aria-busy={submitting}
                >

                  <fieldset
                    className="space-y-5"
                    disabled={
                      accountsLoading ||
                      !!accountsError ||
                      submitting ||
                      approvedAccounts.length === 0
                    }
                  >

                    {/* Source account */}
                    <div>
                      <Label
                        htmlFor="sourceAccountId"
                        className="mb-2 block"
                      >
                        Source account
                      </Label>

                      <select
                        id="sourceAccountId"
                        name="sourceAccountId"
                        value={sourceAccount ? sourceAccountId : ''}
                        onChange={event => {
                          setSourceAccountId(event.target.value);
                          setError('');
                        }}
                        required
                        className="h-12 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <option value="">
                          Select an account
                        </option>

                        {approvedAccounts.map(account => (
                          <option
                            key={account.id}
                            value={account.id}
                          >
                            Account #{account.id} (
                            {formatCurrency(account.balance)})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Destination account */}
                    <div>
                      <Label
                        htmlFor="destinationAccountId"
                        className="mb-2 block"
                      >
                        Destination account ID
                      </Label>

                      <Input
                        id="destinationAccountId"
                        name="destinationAccountId"
                        type="number"
                        min="1"
                        step="1"
                        value={destinationAccountId}
                        onChange={event => {
                          setDestinationAccountId(event.target.value);
                          setError('');
                        }}
                        required
                        placeholder="Enter destination account ID"
                        className="h-12 rounded-xl"
                      />
                    </div>

                    {/* Transfer amount */}
                    <div>
                      <Label
                        htmlFor="amount"
                        className="mb-2 block"
                      >
                        Transfer amount ($)
                      </Label>

                      <Input
                        id="amount"
                        name="amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={amount}
                        onChange={event => {
                          setAmount(event.target.value);
                          setError('');
                        }}
                        required
                        placeholder="0.00"
                        className="h-12 rounded-xl"
                      />

                      <p className="mt-2 text-xs text-muted-foreground">
                        Enter an amount with up to two decimal places.
                      </p>
                    </div>

                  </fieldset>

                  {/* Transfer preview */}
                  <div className="rounded-2xl border border-border bg-background p-5">

                    <div className="mb-4 flex items-center justify-between gap-3">
                      <span className="text-sm text-muted-foreground">
                        Transfer preview
                      </span>

                      <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <div className="space-y-3">

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm text-muted-foreground">
                          From
                        </span>

                        <span className="text-sm font-medium">
                          {sourceAccount
                            ? `Account #${sourceAccount.id}`
                            : 'Not selected'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm text-muted-foreground">
                          To
                        </span>

                        <span className="text-sm font-medium">
                          {destinationAccountId
                            ? `Account #${destinationAccountId}`
                            : 'Not entered'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-border pt-3">

                        <span className="text-sm text-muted-foreground">
                          Total transfer
                        </span>

                        <span className="text-xl font-semibold tabular-nums">
                          {amount &&
                          Number(amount) > 0 &&
                          !error
                            ? formatCurrency(Number(amount))
                            : '$0.00'}
                        </span>

                      </div>

                    </div>
                  </div>

                  {/* Error message */}
                  {error && (
                    <p
                      role="alert"
                      className="text-sm text-destructive"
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
                      submitting ||
                      accountsLoading ||
                      !!accountsError ||
                      !sourceAccount ||
                      !destinationAccountId ||
                      !amount ||
                      Number(amount) <= 0
                    }
                  >
                    {submitting ? (
                      'Processing transfer...'
                    ) : (
                      <>
                        Confirm transfer
                        <ArrowRight className="ml-2 h-4 w-4" />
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
              Transfer funds between your approved accounts.
              Manage your money and keep your account balances
              up to date with Capstone Bank.
            </p>

            {/* Secure transactions */}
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

            {/* Account management */}
            <div className="mt-4 rounded-2xl border border-featured-foreground/10 bg-featured-foreground/5 p-5">

              <p className="text-sm font-semibold">
                Need to manage your accounts?
              </p>

              <p className="mt-2 text-xs leading-relaxed text-featured-foreground/75">
                View your existing accounts and manage your
                banking activities from your dashboard.
              </p>

              <Button
                asChild
                variant="secondary"
                className="mt-5 w-full rounded-xl"
              >
                <Link to="/accounts">
                  View my accounts
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

            </div>

          </aside>
        </div>
      </section>
    </main>
  );
}

export default TransferForm;
