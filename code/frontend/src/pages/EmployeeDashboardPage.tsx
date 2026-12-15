import {useCallback, useEffect, useState} from 'react'

function EmployeeDashboardPage() {
    return (
        <main className="mx-auto max-w-none px-6 py-12">
            <section className="rounded-xl border bg-card p-6">
                <h1 className="text-2xl font-semibold">
                    Employee Dashboard
                </h1>

                {/* Customer Management */}
                <section className="mt-6 rounded-xl border text-card-foreground p-6">
                    <h2 className="text-xl font-semibold">
                        Customer Management
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Search for a customer using their customer ID.
                    </p>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                        <input
                            type="number"
                            placeholder="Enter Customer ID"
                            className="w-full rounded-lg border bg-background px-4 py-2"
                        />

                        <button
                            type="button"
                            className="rounded-lg bg-primary px-6 py-2 text-primary-foreground"
                        >
                            Search
                        </button>
                    </div>
                </section>

                {/* Customer Accounts */}
                <section className="mt-6 rounded-xl border text-card-foreground p-6">
                    <h2 className="text-xl font-semibold">
                        Customer Accounts
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Customer account information will appear here.
                    </p>

                    <div className="mt-4 rounded-lg border bg-background p-4">
                        <p className="text-muted-foreground text-sm">
                            No customer selected.
                        </p>
                    </div>
                </section>

                {/* Pending Applications */}
                <section className="mt-6 rounded-xl border text-card-foreground p-6">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-xl font-semibold">
                            Pending Applications
                        </h2>

                        <span className="w-fit rounded-full bg-yellow-100 px-3 py-1 text-sm text-yellow-800">
                            Awaiting Review
                        </span>
                    </div>

                    <div className="mt-4 rounded-lg border bg-background p-4">
                        <p className="text-muted-foreground text-sm">
                            Pending applications will appear here.
                        </p>

                        <div className="mt-4 flex flex-wrap gap-3">
                            <button
                                type="button"
                                disabled
                                className="rounded-lg bg-primary px-4 py-2 text-primary-foreground opacity-50"
                            >
                                Approve
                            </button>

                            <button
                                type="button"
                                disabled
                                className="rounded-lg border px-4 py-2 opacity-50"
                            >
                                Deny
                            </button>
                        </div>
                    </div>
                </section>
            </section>
        </main>
    )
}
export default EmployeeDashboardPage