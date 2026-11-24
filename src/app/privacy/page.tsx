"use client";

import Link from "next/link";
import AppShell from "../../components/AppShell";

export default function PrivacyPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6 p-5">
        <h1 className="text-2xl font-bold">Privacy Policy</h1>
        <p className="text-sm text-neutral-500">
          Last updated: 24 November 2026 · WealthOS
        </p>

        <section className="space-y-3 text-neutral-300">
          <h2 className="text-lg font-semibold text-white">
            What WealthOS is
          </h2>
          <p>
            WealthOS is a personal finance app. You enter your own money
            details — accounts, transactions, bills, investments, loans,
            budgets and goals — and the app shows you your net worth,
            spending and plans. You can also upload documents such as
            statements for your own reference.
          </p>
        </section>

        <section className="space-y-3 text-neutral-300">
          <h2 className="text-lg font-semibold text-white">
            What data we collect
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-white">Account details:</strong> your
              name, email address and password when you sign up. Passwords
              are stored hashed and cannot be read by anyone, including us.
            </li>
            <li>
              <strong className="text-white">Financial data you enter:</strong>{" "}
              accounts, balances, transactions, bills, investments, loans,
              budgets and goals.
            </li>
            <li>
              <strong className="text-white">Profile details:</strong> your
              display name, emoji and profile photo, if you choose to set
              them.
            </li>
            <li>
              <strong className="text-white">Documents you upload:</strong>{" "}
              files you choose to add on the Documents tab.
            </li>
          </ul>
          <p>
            We do not connect to your bank. All financial data is entered by
            you, by hand. We do not collect your location, contacts, or
            anything from other apps on your device.
          </p>
        </section>

        <section className="space-y-3 text-neutral-300">
          <h2 className="text-lg font-semibold text-white">
            How your data is used and stored
          </h2>
          <p>
            Your data is used only to run the app for you: to show your
            money and to sync it across your own devices when you are signed
            in. It is stored in two places:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              On your device, so the app works for you and your data stays
              yours.
            </li>
            <li>
              In our secure database (Supabase, hosted in Singapore) when you
              sign in, so the same account shows the same data on your
              website, Windows and Android devices.
            </li>
          </ul>
          <p>
            Only you can see your data. Other users cannot see it, and we do
            not share it with anyone.
          </p>
        </section>

        <section className="space-y-3 text-neutral-300">
          <h2 className="text-lg font-semibold text-white">
            What we never do
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>We never sell your data.</li>
            <li>We show no ads and use no advertising trackers.</li>
            <li>We never read your passwords or local app PIN — both are hashed.</li>
            <li>We never access your bank accounts or store payment card details (any optional one-time Pro purchase is processed securely by Google Play or our payment provider).</li>
          </ul>
        </section>

        <section className="space-y-3 text-neutral-300">
          <h2 className="text-lg font-semibold text-white">
            Deleting your account and data
          </h2>
          <p>
            You can delete your account yourself at any time: sign in, open
            the Profile tab and tap &ldquo;Delete my account&rdquo;. That
            permanently deletes your account, your synced data and your
            profile photo. Data stored only on a device is deleted by
            clearing the app&rsquo;s data or uninstalling it.
          </p>
          <p>
            If you cannot sign in, email{" "}
            <a
              href="mailto:appsstores2020@gmail.com"
              className="underline hover:text-white"
            >
              appsstores2020@gmail.com
            </a>{" "}
            from the email address on your account and ask for your account
            to be deleted.
          </p>
        </section>

        <section className="space-y-3 text-neutral-300">
          <h2 className="text-lg font-semibold text-white">Changes</h2>
          <p>
            If this policy changes, the new version will be posted here and
            the date above will be updated.
          </p>
        </section>

        <p className="text-sm text-neutral-500">
          <Link href="/" className="underline hover:text-white">
            Back to WealthOS
          </Link>
        </p>
      </div>
    </AppShell>
  );
}
