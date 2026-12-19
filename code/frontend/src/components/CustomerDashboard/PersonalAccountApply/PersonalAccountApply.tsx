
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";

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

function PersonalAccountApply() {
  const { authenticatedFetch } = useAuth();

  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState("");

  // Fetch authenticated user information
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

  // Apply for individual account
  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await authenticatedFetch(
        "/api/v1/accounts",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const data: Account = await response.json();

        setAccount(data);
        setSuccess(true);
      } else {
        const errorData = await response.json();

        setError(
          errorData.detail ||
          errorData.title ||
          "Account application failed."
        );
      }

    } catch (error) {
      console.error("Request Failed:", error);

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
    <main className="mx-auto max-w-lg px-6 py-12">
      <section className="rounded-xl border bg-card p-6 text-card-foreground">

        {success && account ? (

          <div className="py-8 text-center">

            <h2 className="text-2xl font-semibold text-green-600">
              Account Application Successful!
            </h2>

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

            <p className="mt-3 mb-3 text-sm font-medium">
              Account Status: {account.status}
            </p>

            <Button
              type="button"
              size="lg"
              className="w-full"
              asChild
            >
              <Link to="/">
                Home
              </Link>
            </Button>

          </div>

        ) : (

          <>
            <h2 className="text-2xl font-semibold">
              Review Your Information
            </h2>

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

            {error && (
              <p
                className="mt-4 text-sm text-destructive"
                role="alert"
              >
                {error}
              </p>
            )}

            <form
              className="mt-6 space-y-4"
              onSubmit={apply}
            >
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={loading || !user}
              >
                {loading ? "Processing..." : "Apply Now"}
              </Button>
            </form>
          </>
        )}

      </section>
    </main>
  );
}

export default PersonalAccountApply;
