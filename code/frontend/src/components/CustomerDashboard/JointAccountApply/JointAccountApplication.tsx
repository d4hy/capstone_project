
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/auth";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";

// Expected response after successfully creating a joint account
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
  // Get authenticatedFetch
  const { authenticatedFetch } = useAuth();

  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [jointOwnerUsername, setJointOwnerUsername] = useState("");
  const [error, setError] = useState("");

  // Fetch authenticated user's information
  useEffect(() => {
    async function getUser() {
      try {
        const response = await authenticatedFetch(
          "/api/v1/me",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Unable to retrieve user information.");
        }

        const data: User = await response.json();

        setUser(data);

      } catch (error) {
        console.error("Request Failed:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to connect to the server."
        );
      }
    }

    getUser();
  }, [authenticatedFetch]);

  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    if (!user) {
      setError("Unable to retrieve your user information.");
      return;
    }

    if (!jointOwnerUsername.trim()) {
      setError("Please enter your joint partner's username.");
      return;
    }

    if (jointOwnerUsername.trim() === user.username) {
      setError("You cannot create a joint account with yourself.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Send authenticated joint account application request
      const response = await authenticatedFetch(
        `/api/v1/accounts/jointapply?jointOwnerUsername=${encodeURIComponent(
          jointOwnerUsername.trim()
        )}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        const accountData: Account = data;

        setAccount(accountData);
        setSuccess(true);
      } else {
        setError(
          data.detail ||
          data.title ||
          "Joint account application failed."
        );
      }

    } catch (error) {
      console.error("Request Failed:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <section className="rounded-xl border border-border bg-card p-6 text-card-foreground">

        {success && account ? (

          // Successfully created joint account
          <div className="py-8 text-center">

            <h2 className="text-2xl font-semibold text-green-600">
              Joint Account Application Successful!
            </h2>

            <p className="mt-3 text-sm text-muted-foreground">
              Your joint account application has been submitted.
            </p>

            <p className="mt-6 text-sm text-muted-foreground">
              Account ID: {account.id}
            </p>

            <p className="mt-2 text-sm text-muted-foreground">
              User ID: {account.userId}
            </p>

            <p className="mt-4 text-lg font-semibold">
              Balance: $
              {Number(account.balance).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>

            <p className="mt-3 mb-6 text-sm font-medium">
              Account Status:{" "}
              <span className="text-amber-600">
                {account.status}
              </span>
            </p>

            <Button
              asChild
              size="lg"
              className="w-full"
            >
              <Link to="/">
                Home
              </Link>
            </Button>

          </div>

        ) : (

          // Joint account application form
          <>
            <h2 className="text-2xl font-semibold">
              Apply for a Joint Account
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Open a joint bank account with another registered customer.
            </p>

            {/* Authenticated user's information */}
            <h3 className="mt-6 text-lg font-semibold">
              Your Information
            </h3>

            {!user ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Loading your information...
              </p>
            ) : (
              <dl className="mt-4 space-y-4">

                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Username
                  </dt>
                  <dd className="mt-1 font-medium">
                    {user.username}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    First Name
                  </dt>
                  <dd className="mt-1">
                    {user.firstName}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Last Name
                  </dt>
                  <dd className="mt-1">
                    {user.lastName}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Email
                  </dt>
                  <dd className="mt-1">
                    {user.email}
                  </dd>
                </div>

              </dl>
            )}

            {/* Joint account application form */}
            <h3 className="mt-6 text-lg font-semibold">
              Joint Account Information
            </h3>

            <form
              className="mt-6 space-y-4"
              onSubmit={apply}
              aria-busy={loading}
            >

              <fieldset className="space-y-4" disabled={loading || !user}>

                {/* Joint partner username */}
                <div>
                  <Label
                    htmlFor="jointOwnerUsername"
                    className="mb-2 block"
                  >
                    Joint Partner's Username
                  </Label>

                  <Input
                    id="jointOwnerUsername"
                    name="jointOwnerUsername"
                    type="text"
                    value={jointOwnerUsername}
                    onChange={(e) =>
                      setJointOwnerUsername(e.target.value)
                    }
                    placeholder="Enter partner's username"
                    autoComplete="off"
                    required
                  />

                  <p className="mt-2 text-xs text-muted-foreground">
                    Enter the username of the person you want to share
                    this account with.
                  </p>
                </div>

              </fieldset>

              {/* Error message */}
              {error && (
                <p
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={loading || !user || !jointOwnerUsername.trim()}
              >
                {loading
                  ? "Processing..."
                  : "Apply for Joint Account"}
              </Button>

            </form>
          </>
        )}

      </section>
    </main>
  );
}

export default JointAccountApply;
