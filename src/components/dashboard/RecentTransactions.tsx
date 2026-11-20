"use client";

import { useMemo } from "react";
import { formatRM } from "../../lib/finance";
import type { useFinance } from "../../hooks/useFinance";

export default function RecentTransactions({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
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
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
      <h2 className="text-xl font-bold sm:text-2xl">Recent Transactions</h2>
      <p className="mt-2 text-sm text-neutral-400 sm:text-base">
        Your latest financial activity.
      </p>

      <div className="mt-6 space-y-4">
        {transactions.length === 0 && (
          <p className="text-neutral-500">No transactions yet.</p>
        )}

        {transactions.map((transaction) => {
          const amountColor =
            transaction.type === "Income"
              ? "text-green-400"
              : transaction.type === "Expense"
                ? "text-red-400"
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
              className="flex items-center justify-between gap-3 border-b border-neutral-800 pb-3 last:border-0"
            >
              <div className="min-w-0">
                <h3 className="truncate font-semibold">
                  {transaction.category}
                </h3>
                <p className="truncate text-sm text-neutral-500">
                  {transaction.note || transaction.date}
                </p>
              </div>
              <p
                className={`shrink-0 text-base font-bold sm:text-lg ${amountColor}`}
              >
                {prefix}
                {formatRM(transaction.amount)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
