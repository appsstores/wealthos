"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { calculateFinancialHealth } from "../../lib/finance";
import type { useFinance } from "../../hooks/useFinance";

export default function FinancialHealthCard({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const health = useMemo(
    () =>
      calculateFinancialHealth(
        finance.accounts,
        finance.transactions,
        finance.bills,
        finance.investments,
        finance.loans
      ),
    [
      finance.accounts,
      finance.transactions,
      finance.bills,
      finance.investments,
      finance.loans,
    ]
  );

  const ringColor =
    health.score >= 80
      ? "text-emerald-400"
      : health.score >= 65
        ? "text-cyan-400"
        : health.score >= 45
          ? "text-amber-400"
          : "text-rose-400";

  const badgeStyle =
    health.score >= 80
      ? "bg-emerald-500/15 text-emerald-300"
      : health.score >= 65
        ? "bg-cyan-500/15 text-cyan-300"
        : health.score >= 45
          ? "bg-amber-500/15 text-amber-300"
          : "bg-rose-500/15 text-rose-300";

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5 sm:p-6">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className={`h-5 w-5 ${ringColor}`} />
            <h2 className="text-lg font-bold text-white sm:text-xl">
              Financial Health Score
            </h2>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${badgeStyle}`}
          >
            {health.grade}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-5">
          {/* Score ring */}
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-neutral-800 bg-neutral-900/70">
            <div className="text-center">
              <p className={`text-3xl font-extrabold tabular-nums ${ringColor}`}>
                {health.score}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-neutral-500">
                / 100
              </p>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-neutral-400">Savings rate</span>
              <span className="font-bold tabular-nums text-white">
                {health.savingsRate.toFixed(0)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Emergency runway</span>
              <span className="font-bold tabular-nums text-white">
                {health.emergencyMonths.toFixed(1)} mo
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Overdue bills</span>
              <span
                className={`font-bold tabular-nums ${
                  health.overdueBills > 0 ? "text-rose-400" : "text-emerald-400"
                }`}
              >
                {health.overdueBills}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-neutral-400 sm:text-sm">
          {health.summary}
        </p>
      </div>

      <Link
        href="/atlas"
        className="mt-5 inline-flex items-center justify-between rounded-xl border border-neutral-800 bg-neutral-900/70 px-4 py-2.5 text-xs font-semibold text-neutral-200 transition hover:border-emerald-500/40 hover:text-white"
      >
        <span>Ask Atlas AI how to boost your score</span>
        <ArrowRight className="h-4 w-4 text-emerald-400" />
      </Link>
    </div>
  );
}
