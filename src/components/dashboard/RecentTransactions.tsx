"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getCategoryMeta } from "../../lib/categoryIcons";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import type { useFinance } from "../../hooks/useFinance";

export default function RecentTransactions({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const { formatAmount, openQuickAdd } = useAppPreferences();

  const transactions = useMemo(
    () =>
      [...finance.transactions]
        .sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )
        .slice(0, 5),
    [finance.transactions]
  );

  return (
    <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold sm:text-xl">Recent Activity</h2>
          <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
            Your latest transactions.
          </p>
        </div>
        <Link
          href="/transactions"
          className="shrink-0 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-neutral-300 hover:border-neutral-700 hover:text-white"
        >
          View all
        </Link>
      </div>

      <div className="mt-5 space-y-3">
        {transactions.length === 0 && (
          <div className="rounded-xl border border-dashed border-neutral-800 py-7 text-center">
            <p className="text-sm text-neutral-500">No transactions yet.</p>
            <button
              type="button"
              onClick={openQuickAdd}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Log first transaction
            </button>
          </div>
        )}

        {transactions.map((transaction) => {
          const meta = getCategoryMeta(transaction.category);
          const Icon = meta.icon;
          const amountColor =
            transaction.type === "Income"
              ? "text-emerald-400"
              : transaction.type === "Expense"
                ? "text-rose-400"
                : "text-sky-400";
          const prefix =
            transaction.type === "Income"
              ? "+"
              : transaction.type === "Expense"
                ? "-"
                : "";

          return (
            <div
              key={transaction.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-neutral-900 bg-neutral-900/40 px-3.5 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.bg} ${meta.color}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-white">
                    {transaction.category}
                  </h3>
                  <p className="truncate text-xs text-neutral-500">
                    {transaction.note || transaction.date}
                  </p>
                </div>
              </div>
              <p
                className={`shrink-0 text-sm font-bold tabular-nums sm:text-base ${amountColor}`}
              >
                {prefix}
                {formatAmount(transaction.amount)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
