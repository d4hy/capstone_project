import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth";
import { CheckCircle } from "lucide-react";
import { useState, type FormEvent } from "react";

function AdminCloseAccountForm({selectedAccountId}: {selectedAccountId: number}) {
  const { authenticatedFetch } = useAuth();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleCloseAccount(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await authenticatedFetch(`/api/v1/accounts/${selectedAccountId}/close`, {
        method: "PATCH",
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.detail || data?.title || "Could not close the account.");
        return;
      }

      setSuccess(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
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
          <div className="py-8 text-center">
            <CheckCircle className="mx-auto mb-3 h-12 w-12 text-green-600" />
            <h2 className="text-2xl font-semibold text-green-600">Account Closed</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Account #{selectedAccountId} has been closed successfully.
            </p>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-semibold">Close Account</h2>
            <p className="mt-4">
              Are you sure you want to close account #{selectedAccountId}?
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              This action CANNOT be undone.
            </p>

            <form className="mt-6 space-y-4" onSubmit={handleCloseAccount} aria-busy={loading}>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <Button type="submit" size="lg" variant="destructive" className="w-full" disabled={loading}>
                {loading ? "Closing..." : "Close Account"}
              </Button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}

export default AdminCloseAccountForm;