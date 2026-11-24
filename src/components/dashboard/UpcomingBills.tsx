"use client";

import { useMemo } from "react";
import Link from "next/link";
import { billStatus, daysUntilDue } from "../../lib/finance";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import type { useFinance } from "../../hooks/useFinance";

export default function UpcomingBills({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const { formatAmount } = useAppPreferences();

  const upcoming = useMemo(() => {
    const today = new Date();
    return finance.bills
      .filter((b) => billStatus(b, today) !== "paid")
      .map((b) => ({ ...b, days: daysUntilDue(b, today) }))
      .sort((a, b) => a.days - b.days)
      .slice(0, 5);
  }, [finance.bills]);

  return (
    <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold sm:text-xl">Upcoming Bills</h2>
          <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
            Stay ahead before due dates arrive.
          </p>
        </div>
        <Link
          href="/bills"
          className="shrink-0 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-neutral-300 hover:border-neutral-700 hover:text-white"
        >
          View all
        </Link>
      </div>

      <div className="mt-5 space-y-2.5">
        {upcoming.length === 0 && (
          <p className="rounded-xl border border-dashed border-neutral-800 py-6 text-center text-sm text-neutral-500">
            All bills are settled for this month.
          </p>
        )}

        {upcoming.map((bill) => (
          <div
            key={bill.id}
            className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-neutral-900 bg-neutral-900/40 px-4 py-3"
          >
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-white">
                {bill.name}
              </h3>
              <p className="text-xs text-neutral-500">
                Due day {bill.dueDay} · {bill.category}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-bold tabular-nums text-white">
                {formatAmount(bill.amount)}
              </p>
              <p
                className={`text-xs font-semibold ${
                  bill.days < 0
                    ? "text-rose-400"
                    : bill.days <= 3
                      ? "text-amber-400"
                      : "text-neutral-400"
                }`}
              >
                {bill.days < 0
                  ? `${Math.abs(bill.days)}d overdue`
                  : bill.days === 0
                    ? "Due today"
                    : `in ${bill.days}d`}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
