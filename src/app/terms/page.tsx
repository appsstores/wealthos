"use client";

import Link from "next/link";
import AppShell from "../../components/AppShell";

export default function TermsPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6 p-5 sm:p-8">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Terms of Service</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Last updated: 24 November 2026 · WealthOS
          </p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-neutral-300">
          <h2 className="text-lg font-semibold text-white">
            1. What WealthOS provides
          </h2>
          <p>
            WealthOS is a personal finance tracking, budgeting, and portfolio
            organization tool. WealthOS does not provide banking, lending,
            credit brokerage, cryptocurrency custody, payment processing, or
            regulated financial, investment, or tax advice.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-neutral-300">
          <h2 className="text-lg font-semibold text-white">
            2. Your data &amp; accuracy
          </h2>
          <p>
            All figures, balances, transactions, and insights displayed in
            WealthOS are computed from information you enter or import yourself.
            You are responsible for verifying your own balances, bill due dates,
            tax filings, and financial decisions.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-neutral-300">
          <h2 className="text-lg font-semibold text-white">
            3. Optional One-Time Pro Purchase
          </h2>
          <p>
            WealthOS offers a free core version and an optional one-time
            Lifetime Pro unlock. There are no recurring subscriptions and no
            third-party advertisements. Purchases made through Google Play are
            processed by Google Play Billing and follow Google Play&rsquo;s
            refund policies.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-neutral-300">
          <h2 className="text-lg font-semibold text-white">
            4. Account &amp; Security
          </h2>
          <p>
            You are responsible for safeguarding your login credentials and any
            local PIN you configure. Because local PIN hashes never leave your
            device, forgetting a local PIN may require clearing app data to
            reset (cloud-synced data remains recoverable by signing back in).
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-neutral-300">
          <h2 className="text-lg font-semibold text-white">5. Contact</h2>
          <p>
            Questions or support requests can be sent to{" "}
            <a
              href="mailto:appsstores2020@gmail.com"
              className="underline hover:text-white"
            >
              appsstores2020@gmail.com
            </a>
            .
          </p>
        </section>

        <div className="flex items-center gap-4 pt-2 text-sm text-neutral-500">
          <Link href="/privacy" className="underline hover:text-white">
            Privacy Policy
          </Link>
          <span>·</span>
          <Link href="/" className="underline hover:text-white">
            Back to WealthOS
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
