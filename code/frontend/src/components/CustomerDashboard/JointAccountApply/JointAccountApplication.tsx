
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  ShieldCheck,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/auth";

type Account = {
  id: number;
  userId: number;
  balance: number;
  status: string;
};

type User = {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
};

function JointAccountApply() {
  const { authenticatedFetch } = useAuth();

  const [user, setUser] = useState<User | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [success, setSuccess] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);

  const [jointOwnerUsername, setJointOwnerUsername] = useState("");
  const [error, setError] = useState("");

  const submittingRef = useRef(false);

  // Retrieve authenticated user information.
  useEffect(() => {
    let cancelled = false;

    async function getUser() {
      try {
        const response = await authenticatedFetch("/api/v1/me", {
          method: "GET",
        });

        if (!response.ok) {
          throw new Error("Unable to retrieve your user information.");
        }

        const data: User = await response.json();

        if (!cancelled) {
          setUser(data);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to connect to the server."
          );
        }
      } finally {
        if (!cancelled) {
          setUserLoading(false);
        }
      }
    }

    getUser();

    return () => {
      cancelled = true;
    };
  }, [authenticatedFetch]);

  // Submit joint account application.
  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) return;

    if (!user) {
      setError("Unable to retrieve your user information.");
      return;
    }

    const username = jointOwnerUsername.trim();

    if (!username) {
      setError("Please enter your joint partner's username.");
      return;
    }

    if (username.toLowerCase() === user.username.toLowerCase()) {
      setError("You cannot create a joint account with yourself.");
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      const response = await authenticatedFetch(
        `/api/v1/accounts/jointapply?jointOwnerUsername=${encodeURIComponent(username)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail ||
          data?.title ||
          "Joint account application failed."
        );
      }

      setAccount(data as Account);
      setSuccess(true);

    } catch (error) {
      console.error("Joint account application failed:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to connect to the server. Please try again."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  // Loading applicant information.
  if (userLoading) {
    return (
      <main className="min-h-[70vh] bg-background px-5 py-16">
        <div className="mx-auto max-w-lg">
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <div
              className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary"
              role="status"
              aria-label="Loading"
            />
            <p className="font-medium">Loading your information...</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Please wait while we retrieve your account details.
            </p>
          </div>
        </div>
      </main>
    );
  }

  // Successful application.
  if (success && account) {
    return (
      <main className="min-h-[70vh] bg-background px-5 py-16">
        <section className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div className="text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              Application successful!
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Your joint account application has been submitted successfully.
            </p>
          </div>

          <div className="mt-8 rounded-xl border border-border bg-background p-5">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Wallet className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-semibold">
                  Account information
                </h2>
                <p className="text-xs text-muted-foreground">
                  Your new joint account
                </p>
              </div>
            </div>

            <dl className="mt-5 space-y-4">

              <div className="flex justify-between gap-4">
                <dt className="text-sm text-muted-foreground">
                  Account ID
                </dt>
                <dd className="text-sm font-medium">
                  {account.id}
                </dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-sm text-muted-foreground">
                  Balance
                </dt>
                <dd className="text-sm font-semibold tabular-nums">
                  {Number(account.balance).toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                  })}
                </dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-sm text-muted-foreground">
                  Status
                </dt>
                <dd className="text-sm font-medium text-accent-foreground">
                  {account.status}
                </dd>
              </div>

            </dl>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-xl bg-muted p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Keep your account information secure. You can manage your
              banking activities from your dashboard.
            </p>
          </div>

          <Button asChild className="mt-6 h-11 w-full" size="lg">
            <Link to="/">
              Return to home
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>

        </section>
      </main>
    );
  }

  // Application form.
  return (
    <main className="min-h-screen bg-background px-5 py-12 text-foreground sm:px-8 sm:py-16">

      <div className="mx-auto max-w-2xl">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <section className="overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm">

          {/* Header */}
          <div className="border-b border-border px-6 py-7 sm:px-8">

            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Users className="h-6 w-6" />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Apply for a joint account
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Open a shared bank account with another registered customer
              and manage your finances together.
            </p>

          </div>

          <div className="space-y-8 p-6 sm:p-8">

            {/* Applicant information */}
            <section aria-labelledby="applicant-heading">

              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                  <UserRound className="h-5 w-5" />
                </div>

                <div>
                  <h2
                    id="applicant-heading"
                    className="font-semibold"
                  >
                    Your information
                  </h2>

                </div>
              </div>

              {user && (
                <dl className="grid gap-5 rounded-xl border border-border bg-background p-4 sm:grid-cols-2 sm:p-5">

                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      Username
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium">
                      {user.username}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      Full name
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium">
                      {user.firstName} {user.lastName}
                    </dd>
                  </div>

                  <div className="sm:col-span-2">
                    <dt className="text-xs font-medium text-muted-foreground">
                      Email address
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium">
                      {user.email}
                    </dd>
                  </div>

                </dl>
              )}

            </section>

            {/* Joint account information */}
            <section aria-labelledby="joint-heading">

              <div className="mb-5">
                <h2
                  id="joint-heading"
                  className="font-semibold"
                >
                  Joint account information
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Enter the details of the person you want to share
                  this account with.
                </p>
              </div>

              <form
                onSubmit={apply}
                className="space-y-5"
                aria-busy={submitting}
                noValidate
              >

                <fieldset disabled={submitting || !user} className="space-y-2">

                  <Label htmlFor="jointOwnerUsername">
                    Joint partner's username
                  </Label>

                  <Input
                    id="jointOwnerUsername"
                    name="jointOwnerUsername"
                    type="text"
                    placeholder="Enter partner's username"
                    autoComplete="off"
                    value={jointOwnerUsername}
                    onChange={(event) => {
                      setJointOwnerUsername(event.target.value);
                      setError("");
                    }}
                    required
                    aria-invalid={!!error}
                    aria-describedby="username-help"
                  />

                  <p
                    id="username-help"
                    className="text-xs leading-relaxed text-muted-foreground"
                  >
                    Your joint partner must already have a registered
                    account with the bank.
                  </p>

                </fieldset>

                {/* Security information */}
                <div className="flex gap-3 rounded-xl border border-border bg-muted/50 p-4">

                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />

                  <div>
                    <p className="text-sm font-medium">
                      Secure application
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Make sure you enter the correct username before
                      submitting your application.
                    </p>
                  </div>

                </div>

                {/* Error message */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                  >
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="h-12 w-full rounded-xl"
                  disabled={
                    submitting ||
                    !user ||
                    !jointOwnerUsername.trim()
                  }
                >
                  {submitting ? (
                    <>
                      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Processing application...
                    </>
                  ) : (
                    <>
                      Apply for joint account
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

              </form>

            </section>

          </div>

        </section>

      </div>

    </main>
  );
}

export default JointAccountApply;