import { Button } from '@/components/ui/button';

function FransferFromAtoB() {

  const inputClass =
    'w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';

  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <section className="rounded-xl border bg-card p-6 text-card-foreground">

        <h2 className="text-2xl font-semibold">
          Make a transfer
        </h2>

        <form className="mt-6 space-y-4">

          <div>
            <label
              htmlFor="accountId"
              className="mb-1.5 block text-sm font-medium"
            >
              Destination Account ID
            </label>

            <input
              id="accountId"
              name="accountId"
              type="number"
              required
              placeholder="Enter Account Destination ID..."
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
              required
              placeholder="Enter amount"
              className={inputClass}
            />
          </div>

          <Button type="submit" size="lg" className="w-full">
            Deposit
          </Button>

        </form>
      </section>
    </main>
  );
}

export default FransferFromAtoB;