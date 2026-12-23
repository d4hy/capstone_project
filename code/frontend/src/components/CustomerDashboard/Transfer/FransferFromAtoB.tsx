import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/auth';
import { filterAccountsByStatus, type Account } from '@/lib/accountSearch';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';

function FransferFromAtoB() {
  const { authenticatedFetch } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState('');
  const [sourceAccountId, setSourceAccountId] = useState('');
  const [destinationAccountId, setDestinationAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const submittingRef = useRef(false);

  const inputClass =
    'w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';

  const approvedAccounts = filterAccountsByStatus(accounts, 'APPROVED');
  const sourceAccount = approvedAccounts.find(account => String(account.id) === sourceAccountId);
  const formatCurrency = (value: number) => value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  });

  const loadAccounts = useCallback((signal?: AbortSignal) => {
    return authenticatedFetch('/api/v1/accounts', { signal })
      .then(async response => {
        if (!response.ok) throw new Error('Could not load your accounts.');
        const data: Account[] = await response.json();
        if (!signal?.aborted) {
          setAccounts(data);
          setAccountsError('');
        }
      })
      .catch(() => {
        if (!signal?.aborted) setAccountsError('Could not load your accounts. Refresh before making a transfer.');
      })
      .finally(() => {
        if (!signal?.aborted) setAccountsLoading(false);
      });
  }, [authenticatedFetch]);

  useEffect(() => {
    const controller = new AbortController();
    void loadAccounts(controller.signal);
    return () => controller.abort();
  }, [loadAccounts]);

  function refreshAccounts() {
    setAccountsLoading(true);
    return loadAccounts();
  }

  async function handleTransfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || accountsLoading || accountsError) return;

    setError('');
    setSuccess('');

    const destinationId = Number(destinationAccountId);
    const numericAmount = Number(amount);

    if (!sourceAccount) {
      setError('Select one of your approved accounts.');
      return;
    }
    if (!Number.isSafeInteger(destinationId) || destinationId <= 0) {
      setError('Enter a valid destination account ID.');
      return;
    }
    if (sourceAccount.id === destinationId) {
      setError('Choose a destination account different from the source account.');
      return;
    }
    if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(amount) || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Enter a positive amount with up to two decimal places.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const query = new URLSearchParams({ toAccountId: String(destinationId), amount });
      const response = await authenticatedFetch(
        `/api/v1/accounts/${sourceAccount.id}/transfer?${query}`,
        { method: 'PATCH' }
      );

      if (!response.ok) {
        const problem = await response.json().catch(() => null);
        if (response.status < 500) {
          setError(problem?.detail || problem?.title || 'Transfer failed.');
          return;
        }
        throw new Error('The transfer outcome could not be confirmed.');
      }

      // The transfer endpoint returns an empty success response. Reload balances separately.
      setSuccess(`${formatCurrency(numericAmount)} transferred from account #${sourceAccount.id} to account #${destinationId}.`);
      setAmount('');
      setDestinationAccountId('');
    } catch {
      // A network failure can occur after the server commits the transfer. Never retry automatically.
      setError('Could not confirm the transfer. Check your refreshed balances before trying again.');
    } finally {
      await refreshAccounts();
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <Link to="/dashboard" className="mb-6 inline-block text-sm underline underline-offset-4">Back to dashboard</Link>
      <section className="rounded-xl border bg-card p-6 text-card-foreground">

        <h2 className="text-2xl font-semibold">
          Make a transfer
        </h2>

        {accountsLoading && <p role="status" className="mt-4 text-sm text-muted-foreground">Loading your accounts...</p>}
        {accountsError && (
          <div className="mt-4 space-y-2">
            <p role="alert" className="text-sm text-destructive">{accountsError}</p>
            <Button type="button" variant="outline" disabled={accountsLoading || submitting} onClick={() => void refreshAccounts()}>
              Refresh accounts
            </Button>
          </div>
        )}
        {!accountsLoading && !accountsError && approvedAccounts.length === 0 && (
          <p role="status" className="mt-4 text-sm text-muted-foreground">You need an approved account to make a transfer.</p>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleTransfer} aria-busy={submitting}>
          <fieldset className="space-y-4" disabled={accountsLoading || !!accountsError || submitting || approvedAccounts.length === 0}>

            <div>
              <label htmlFor="sourceAccountId" className="mb-1.5 block text-sm font-medium">
                Source Account
              </label>
              <select
                id="sourceAccountId"
                name="sourceAccountId"
                value={sourceAccount ? sourceAccountId : ''}
                onChange={event => setSourceAccountId(event.target.value)}
                required
                className={inputClass}
              >
                <option value="">Select an account</option>
                {approvedAccounts.map(account => (
                  <option key={account.id} value={account.id}>
                    Account #{account.id} ({formatCurrency(account.balance)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="destinationAccountId"
                className="mb-1.5 block text-sm font-medium"
              >
                Destination Account ID
              </label>

              <input
                id="destinationAccountId"
                name="destinationAccountId"
                type="number"
                min="1"
                step="1"
                value={destinationAccountId}
                onChange={event => setDestinationAccountId(event.target.value)}
                required
                placeholder="Enter destination account ID"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="amount"
                className="mb-1.5 block text-sm font-medium"
              >
                Amount ($)
              </label>

              <input
                id="amount"
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={event => setAmount(event.target.value)}
                required
                placeholder="Enter amount"
                className={inputClass}
              />
            </div>

            <Button type="submit" size="lg" className="w-full">
              {submitting ? 'Processing...' : 'Transfer'}
            </Button>
          </fieldset>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {success && <p role="status" className="text-sm text-foreground">{success}</p>}
        </form>
      </section>
    </main>
  );
}

export default FransferFromAtoB;
