"use client";

import { useMemo } from "react";
import Link from "next/link";
import { billStatus, daysUntilDue, formatRM } from "../../lib/finance";
import type { useFinance } from "../../hooks/useFinance";

export default function UpcomingBills({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const upcoming = useMemo(() => {
    const today = new Date();
    return finance.bills
      .filter((b) => billStatus(b, today) !== "paid")
      .map((b) => ({ ...b, days: daysUntilDue(b, today) }))
      .sort((a, b) => a.days - b.days)
      .slice(0, 5);
  }, [finance.bills]);

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold sm:text-2xl">Upcoming Bills</h2>
          <p className="mt-2 text-sm text-neutral-400 sm:text-base">
            What is due next, before it is due.
          </p>
        </div>
        <Link
          href="/bills"
          className="shrink-0 rounded-lg bg-neutral-800 px-3 py-2 text-sm font-semibold hover:bg-neutral-700"
        >
          View all →
        </Link>
      </div>

      <div className="mt-6 space-y-3">
        {upcoming.length === 0 && (
          <p className="text-neutral-500">
            No unpaid bills — everything is settled for this month.
          </p>
        )}

        {upcoming.map((bill) => (
          <div
            key={bill.id}
            className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-neutral-800/40 p-4"
          >
            <div className="min-w-0">
              <h3 className="truncate font-semibold">{bill.name}</h3>
              <p className="text-sm text-neutral-500">
                Due day {bill.dueDay} · {bill.category}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-bold">{formatRM(bill.amount)}</p>
              <p
                className={`text-sm font-semibold ${
                  bill.days < 0
                    ? "text-red-400"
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
