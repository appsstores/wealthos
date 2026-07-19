"use client";

import Sidebar from "../components/Sidebar";
import SummaryCards from "../components/dashboard/SummaryCards";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import AccountsOverview from "../components/dashboard/AccountsOverview";
import TopSpending from "../components/dashboard/TopSpending";
import MonthlySpendingChart from "../components/dashboard/MonthlySpendingChart";
import QuickActions from "../components/dashboard/QuickActions";

export default function Home() {
  return (
    <main className="flex min-h-screen bg-black text-white">
      <Sidebar />

      <div className="flex-1 p-10">

        <h1 className="text-5xl font-bold">
          Good Evening, Hari 👋
        </h1>

        <p className="mt-3 text-neutral-400">
          Welcome to your Personal AI Financial Operating System.
        </p>

        <SummaryCards />

        <div className="mt-10 grid grid-cols-2 gap-6">

          <RecentTransactions />

          <AccountsOverview />

          <TopSpending />

          <MonthlySpendingChart />

        </div>

        <div className="mt-10">

          <QuickActions />

        </div>

      </div>

    </main>
  );
}