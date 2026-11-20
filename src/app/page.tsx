"use client";

import AppShell from "../components/AppShell";
import SummaryCards from "../components/dashboard/SummaryCards";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import AccountsOverview from "../components/dashboard/AccountsOverview";
import TopSpending from "../components/dashboard/TopSpending";
import MonthlySpendingChart from "../components/dashboard/MonthlySpendingChart";
import UpcomingBills from "../components/dashboard/UpcomingBills";
import QuickActions from "../components/dashboard/QuickActions";
import { useFinance } from "../hooks/useFinance";

export default function Home() {
  const finance = useFinance();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
        <h1 className="text-3xl font-bold sm:text-5xl">
          Good Evening, Hari 👋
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
