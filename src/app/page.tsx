"use client";

import { useEffect, useState } from "react";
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

export default function Home() {
  const finance = useFinance();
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

  // First run: ask for the user's name before showing the dashboard.
  if (!nameLoaded) {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
          <p className="text-neutral-400">Loading…</p>
        </div>
      </AppShell>
    );
  }

  if (!userName) {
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
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
        <h1 className="text-3xl font-bold sm:text-5xl">
          {greetingForHour(new Date().getHours())}, {userName} 👋
        </h1>

        <p className="mt-3 text-neutral-400">
          Welcome to your Personal AI Financial Operating System.
        </p>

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
