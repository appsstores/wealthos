"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CloudOff, RefreshCw, AlertTriangle } from "lucide-react";
import AppShell from "../components/AppShell";
import SummaryCards from "../components/dashboard/SummaryCards";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import AccountsOverview from "../components/dashboard/AccountsOverview";
import TopSpending from "../components/dashboard/TopSpending";
import MonthlySpendingChart from "../components/dashboard/MonthlySpendingChart";
import UpcomingBills from "../components/dashboard/UpcomingBills";
import QuickActions from "../components/dashboard/QuickActions";
import NetWorthForecastChart from "../components/dashboard/NetWorthForecastChart";
import FinancialHealthCard from "../components/dashboard/FinancialHealthCard";
import SmartAlertsBanner from "../components/dashboard/SmartAlertsBanner";
import { useFinance } from "../hooks/useFinance";
import { useAppPreferences } from "../context/AppPreferencesContext";
import { CURRENCIES, type CurrencyCode } from "../lib/currency";
import { loadUserName, saveUserName } from "../lib/storage";

function greetingForHour(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function SyncPill({
  status,
  configured,
  signedIn,
  email,
}: {
  status: string;
  configured: boolean;
  signedIn: boolean;
  email?: string | null;
}) {
  if (!configured) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-800 bg-neutral-900 px-3 py-1 text-xs text-neutral-400">
        <CloudOff className="h-3.5 w-3.5" />
        Local vault on this device
      </span>
    );
  }
  if (!signedIn) {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5 text-xs text-neutral-400">
        <span>Data stored on this device</span>
        <span>·</span>
        <Link
          href="/auth"
          className="font-semibold text-emerald-400 underline hover:text-emerald-300"
        >
          Sign in to sync across devices
        </Link>
      </span>
    );
  }
  if (status === "synced") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Synced{email ? ` · ${email}` : ""}
      </span>
    );
  }
  if (status === "syncing") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
        Syncing…
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
      <AlertTriangle className="h-3.5 w-3.5" />
      {status === "conflict" ? "Sync paused — account mismatch" : "Sync pending — saved locally"}
    </span>
  );
}

export default function Home() {
  const finance = useFinance();
  const { currency, setCurrency, isPro } = useAppPreferences();
  const { auth, syncStatus, syncError, syncConflict, resolveSyncConflict } =
    finance;
  const [userName, setUserName] = useState<string | null>(null);
  const [nameLoaded, setNameLoaded] = useState(false);
  const [nameInput, setNameInput] = useState("");

  useEffect(() => {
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

  const displayName = auth.displayName ?? userName;

  if (!nameLoaded || auth.loading) {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
          <div className="h-10 w-56 animate-pulse rounded-xl bg-neutral-900" />
          <div className="mt-6 h-48 animate-pulse rounded-3xl bg-neutral-900" />
        </div>
      </AppShell>
    );
  }

  if (!displayName) {
    return (
      <AppShell>
        <div className="mx-auto flex min-h-[75vh] w-full max-w-md items-center justify-center p-4 sm:p-6">
          <div className="w-full rounded-3xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl sm:p-8">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/wealthos-icon.jpg"
                alt="WealthOS"
                className="h-12 w-12 rounded-2xl border border-neutral-800 object-cover"
              />
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Welcome to WealthOS
                </h1>
                <p className="text-xs text-neutral-400">
                  Your money, in one place. No ads.
                </p>
              </div>
            </div>

            <label
              htmlFor="user-name"
              className="mt-6 block text-sm font-medium text-neutral-300"
            >
              What should we call you?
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
              className="mt-2 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-white placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
            />

            <label
              htmlFor="onboarding-currency"
              className="mt-4 block text-sm font-medium text-neutral-300"
            >
              Primary currency {!isPro && "(MYR on Free · 11 currencies on Pro)"}
            </label>
            <select
              id="onboarding-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="mt-2 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-white focus:border-emerald-500 focus:outline-none"
            >
              {CURRENCIES.map((c) => (
                <option
                  key={c.code}
                  value={c.code}
                  disabled={!isPro && c.code !== "MYR"}
                >
                  {c.label}
                  {!isPro && c.code !== "MYR" ? " (Pro)" : ""}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={saveName}
              disabled={!nameInput.trim()}
              className="mt-6 w-full rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-black transition hover:bg-emerald-400 disabled:opacity-40"
            >
              Get Started
            </button>

            {auth.configured && !auth.user ? (
              <Link
                href="/auth"
                className="mt-4 block w-full text-center text-xs text-neutral-400 underline hover:text-white"
              >
                Already have an account? Sign in to sync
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
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-neutral-500">
              {greetingForHour(new Date().getHours())}
            </p>
            <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {displayName}
            </h1>
          </div>
          <SyncPill
            status={syncStatus}
            configured={auth.configured}
            signedIn={Boolean(auth.user)}
            email={auth.user?.email}
          />
        </div>

        {syncStatus === "error" && syncError ? (
          <p className="mt-4 rounded-xl border border-rose-900/70 bg-rose-950/40 px-4 py-3 text-xs text-rose-200 sm:text-sm">
            Cloud sync failed ({syncError}). Your data is safe on this device —
            it will retry automatically on your next change.
          </p>
        ) : null}

        {syncConflict ? (
          <div className="mt-4 rounded-2xl border border-amber-900 bg-amber-950/40 px-4 py-3 text-sm text-amber-200">
            <p className="font-semibold">
              This device was used by another account before.
            </p>
            <p className="mt-1 text-xs text-amber-200/80">
              To avoid mixing up two people&apos;s money, sync is paused. Choose
              what to do with the data on this device:
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => void resolveSyncConflict("upload")}
                className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-neutral-200"
              >
                Upload this device&apos;s data to my account
              </button>
              <button
                type="button"
                onClick={() => void resolveSyncConflict("fresh")}
                className="rounded-xl border border-neutral-600 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
              >
                Start fresh from my cloud
              </button>
            </div>
          </div>
        ) : null}

        <SmartAlertsBanner finance={finance} />

        <SummaryCards finance={finance} />

        <div className="mt-5 grid grid-cols-1 gap-5 lg:mt-8 lg:grid-cols-[1.55fr_1fr]">
          <NetWorthForecastChart finance={finance} />
          <FinancialHealthCard finance={finance} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:mt-8 lg:grid-cols-2">
          <TopSpending finance={finance} />
          <MonthlySpendingChart finance={finance} />
          <RecentTransactions finance={finance} />
          <AccountsOverview finance={finance} />
        </div>

        <div className="mt-5 lg:mt-8">
          <UpcomingBills finance={finance} />
        </div>

        <div className="mt-5 lg:mt-8">
          <QuickActions />
        </div>
      </div>
    </AppShell>
  );
}
