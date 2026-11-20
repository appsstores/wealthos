"use client";

import { useMemo } from "react";
import { formatRM, spendingByCategory } from "../../lib/finance";
import type { useFinance } from "../../hooks/useFinance";

function getEmoji(category: string) {
  switch (category.toLowerCase()) {
    case "food":
      return "🍔";
    case "shopping":
      return "🛍️";
    case "entertainment":
      return "🎬";
    case "transport":
      return "🚗";
    case "salary":
      return "💼";
    case "health":
    case "healthcare":
      return "🏥";
    default:
      return "💸";
  }
}

export default function TopSpending({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const spending = useMemo(
    () => spendingByCategory(finance.transactions).slice(0, 5),
    [finance.transactions]
  );

  const highest = spending.length > 0 ? spending[0].amount : 1;

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-green-500 sm:p-6">
      <h2 className="text-xl font-bold sm:text-2xl">Top Spending</h2>
      <p className="mt-2 text-sm text-neutral-400 sm:text-base">
        Highest expense categories this month.
      </p>

      <div className="mt-6 space-y-6">
        {spending.length === 0 && (
          <p className="text-neutral-500">No spending data.</p>
        )}

        {spending.map(({ category, amount }) => (
          <div key={category}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="text-2xl">{getEmoji(category)}</span>
                <span className="truncate font-medium">{category}</span>
              </div>
              <span className="shrink-0 font-bold text-red-400">
                {formatRM(amount)}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-neutral-800">
              <div
                className="h-full rounded-full bg-red-500 transition-all duration-700"
                style={{ width: `${(amount / highest) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
