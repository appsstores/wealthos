"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "../components/AppShell";
import SummaryCards from "../components/dashboard/SummaryCards";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import AccountsOverview from "../components/dashboard/AccountsOverview";
import TopSpending from "../components/dashboard/TopSpending";
import MonthlySpendingChart from "../components/dashboard/MonthlySpendingChart";
import UpcomingBills from "../components/dashboard/UpcomingBills";
import QuickActions from "../components/dashboard/QuickActions";
import { useFinance } from "../hooks/useFinance";
import { loadUserName, saveUserName } from "../lib/storage";

function greetingForHour(hour: number): string {
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

function syncStatusText(
  status: string,
  configured: boolean,
  signedIn: boolean
): string {
  if (!configured) return "Local only — cloud sync is not set up yet";
  if (!signedIn) return "Not signed in — data stays on this device only";
  if (status === "synced") return "✓ Synced across your devices";
  if (status === "syncing") return "Syncing…";
  if (status === "conflict")
    return "Sync paused — this device was used by another account";
  if (status === "error") return "Sync failed — your data is safe on this device";
  return "Local only";
}

export default function Home() {
  const finance = useFinance();
  const { auth, syncStatus, syncError, syncConflict, resolveSyncConflict } =
    finance;
  const [userName, setUserName] = useState<string | null>(null);
  const [nameLoaded, setNameLoaded] = useState(false);
  const [nameInput, setNameInput] = useState("");

  useEffect(() => {
    // Reading localStorage after mount is intended: the server render
    // has no access to the stored name.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUserName(loadUserName());
    setNameLoaded(true);
  }, []);

  const saveName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    saveUserName(trimmed);
    setUserName(trimmed);
  };

  // The account name wins when signed in; otherwise the local name.
  const displayName = auth.displayName ?? userName;

  if (!nameLoaded || auth.loading) {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
          <p className="text-neutral-400">Loading…</p>
        </div>
      </AppShell>
    );
  }

  if (!displayName) {
    return (
      <AppShell>
        <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center justify-center p-4 sm:p-6">
          <div className="w-full rounded-2xl border border-neutral-800 bg-neutral-950 p-6 sm:p-8">
            <h1 className="text-3xl font-bold">Welcome to WealthOS 👋</h1>
            <p className="mt-3 text-neutral-400">
              Your Personal AI Financial Operating System. Let&apos;s start
              with your name.
            </p>
            <label
              htmlFor="user-name"
              className="mt-6 block text-sm font-medium text-neutral-300"
            >
              What&apos;s your name?
            </label>
            <input
              id="user-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveName();
              }}
              placeholder="Your name"
              autoFocus
              className="mt-2 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-3 text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
            />
            <button
              type="button"
              onClick={saveName}
              disabled={!nameInput.trim()}
              className="mt-4 w-full rounded-lg bg-white px-6 py-3 font-semibold text-black hover:bg-neutral-200 disabled:opacity-50"
            >
              Continue
            </button>
            {auth.configured && !auth.user ? (
              <Link
                href="/auth"
                className="mt-4 block w-full text-center text-sm text-neutral-400 underline hover:text-white"
              >
                Or sign in / create an account to sync across devices
              </Link>
            ) : null}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
        <h1 className="text-3xl font-bold sm:text-5xl">
          {greetingForHour(new Date().getHours())}, {displayName} 👋
        </h1>

        <p className="mt-3 text-neutral-400">
          Welcome to your Personal AI Financial Operating System.
        </p>

        <p className="mt-2 text-sm text-neutral-500">
          {syncStatusText(syncStatus, auth.configured, Boolean(auth.user))}
          {auth.user ? ` · ${auth.user.email}` : null}
          {auth.configured && !auth.user ? (
            <>
              {" · "}
              <Link href="/auth" className="underline hover:text-white">
                Sign in to sync
              </Link>
            </>
          ) : null}
        </p>

        {syncStatus === "error" && syncError ? (
          <p className="mt-4 rounded-lg border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-300">
            Cloud sync failed ({syncError}). Your data is safe on this
            device — it will try again when you make a change.
          </p>
        ) : null}

        {syncConflict ? (
          <div className="mt-4 rounded-lg border border-yellow-900 bg-yellow-950/50 px-4 py-3 text-sm text-yellow-200">
            <p className="font-semibold">
              This device was used by another account before.
            </p>
            <p className="mt-1 text-yellow-200/80">
              To avoid mixing up two people&apos;s money, sync is paused.
              Choose what to do with the data on this device:
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => void resolveSyncConflict("upload")}
                className="rounded-lg bg-white px-4 py-2 font-semibold text-black hover:bg-neutral-200"
              >
                Upload this device&apos;s data to my account
              </button>
              <button
                type="button"
                onClick={() => void resolveSyncConflict("fresh")}
                className="rounded-lg border border-neutral-600 px-4 py-2 font-semibold text-white hover:bg-neutral-800"
              >
                Start fresh from my cloud
              </button>
            </div>
          </div>
        ) : null}

        <SummaryCards finance={finance} />

        <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-10 lg:grid-cols-2">
          <RecentTransactions finance={finance} />
          <AccountsOverview finance={finance} />
          <TopSpending finance={finance} />
          <MonthlySpendingChart finance={finance} />
        </div>

        <div className="mt-6 lg:mt-10">
          <UpcomingBills finance={finance} />
        </div>

        <div className="mt-6 lg:mt-10">
          <QuickActions />
        </div>
      </div>
    </AppShell>
  );
}
