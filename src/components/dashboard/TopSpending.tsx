"use client";

import { useEffect, useMemo, useState } from "react";
import { loadTransactions } from "../../lib/storage";
import { Transaction } from "../../types/transaction";

export default function TopSpending() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    setTransactions(loadTransactions());
  }, []);

  const spending = useMemo(() => {
    const totals: Record<string, number> = {};

    transactions
      .filter((t) => t.type === "Expense")
      .forEach((t) => {
        totals[t.category] =
          (totals[t.category] ?? 0) + t.amount;
      });

    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [transactions]);

  const highest =
    spending.length > 0 ? spending[0][1] : 1;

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
        return "🏥";

      default:
        return "💸";
    }
  }

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 transition hover:border-green-500">

      <h2 className="text-2xl font-bold">
        Top Spending
      </h2>

      <p className="mt-2 text-neutral-400">
        Highest expense categories.
      </p>

      <div className="mt-8 space-y-6">

        {spending.length === 0 && (
          <p className="text-neutral-500">
            No spending data.
          </p>
        )}

        {spending.map(([category, amount]) => (
          <div key={category}>

            <div className="mb-2 flex items-center justify-between">

              <div className="flex items-center gap-3">

                <span className="text-2xl">
                  {getEmoji(category)}
                </span>

                <span className="font-medium">
                  {category}
                </span>

              </div>

              <span className="font-bold text-red-400">
                RM{" "}
                {amount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>

            </div>

            <div className="h-3 overflow-hidden rounded-full bg-neutral-800">

              <div
                className="h-full rounded-full bg-red-500 transition-all duration-700"
                style={{
                  width: `${
                    (amount / highest) * 100
                  }%`,
                }}
              />

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}