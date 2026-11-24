"use client";

import { useMemo, useState } from "react";
import { Flame, Snowflake, Sparkles } from "lucide-react";
import type { Loan } from "../types/loan";
import { simulateDebtPayoff } from "../lib/finance";
import { useAppPreferences } from "../context/AppPreferencesContext";

function formatMonths(months: number): string {
  if (months <= 0) return "Debt-free";
  const yrs = Math.floor(months / 12);
  const rem = months % 12;
  if (yrs === 0) return `${rem} mo`;
  if (rem === 0) return `${yrs} yr`;
  return `${yrs} yr ${rem} mo`;
}

export default function DebtPayoffPlanner({ loans }: { loans: Loan[] }) {
  const { formatAmount, currencySymbol } = useAppPreferences();
  const [extraMonthly, setExtraMonthly] = useState(200);

  const activeLoans = useMemo(
    () => loans.filter((l) => l.balance > 0),
    [loans]
  );

  const baseline = useMemo(
    () => simulateDebtPayoff(activeLoans, 0),
    [activeLoans]
  );
  const boosted = useMemo(
    () => simulateDebtPayoff(activeLoans, extraMonthly),
    [activeLoans, extraMonthly]
  );

  if (activeLoans.length === 0) return null;

  const interestSavedByAvalanche = Math.max(
    0,
    boosted.snowball.totalInterest - boosted.avalanche.totalInterest
  );
  const interestSavedByExtra = Math.max(
    0,
    baseline.avalanche.totalInterest - boosted.avalanche.totalInterest
  );
  const monthsSavedByExtra = Math.max(
    0,
    baseline.avalanche.months - boosted.avalanche.months
  );

  return (
    <section className="mt-8 rounded-3xl border border-neutral-800/90 bg-neutral-950 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/15 px-3 py-1 text-xs font-semibold text-purple-300">
            <Sparkles className="h-3.5 w-3.5" />
            Debt Payoff Simulator
          </span>
          <h2 className="mt-2.5 text-xl font-bold text-white sm:text-2xl">
            Snowball vs. Avalanche
          </h2>
          <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
            Simulate adding extra monthly payments to become debt-free faster.
          </p>
        </div>

        <div className="rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-right">
          <p className="text-[11px] text-neutral-400">Extra payment / month</p>
          <p className="text-base font-bold tabular-nums text-emerald-400">
            +{formatAmount(extraMonthly)}
          </p>
        </div>
      </div>

      {/* Extra payment slider */}
      <div className="mt-5">
        <input
          type="range"
          min={0}
          max={2500}
          step={50}
          value={extraMonthly}
          onChange={(e) => setExtraMonthly(Number(e.target.value))}
          aria-label="Extra monthly debt payment"
          className="h-2 w-full cursor-pointer accent-emerald-500"
        />
        <div className="mt-1.5 flex justify-between text-[11px] text-neutral-500">
          <span>{currencySymbol} 0</span>
          <span>{currencySymbol} 500</span>
          <span>{currencySymbol} 1,000</span>
          <span>{currencySymbol} 2,500</span>
        </div>
      </div>

      {/* Strategy comparison cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Avalanche */}
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">
                Avalanche (Highest Interest First)
              </h3>
            </div>
            <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
              Saves Most
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] text-neutral-400">Debt-free in</p>
              <p className="mt-0.5 text-lg font-extrabold tabular-nums text-white">
                {formatMonths(boosted.avalanche.months)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-400">Est. total interest</p>
              <p className="mt-0.5 text-lg font-extrabold tabular-nums text-emerald-400">
                {formatAmount(boosted.avalanche.totalInterest)}
              </p>
            </div>
          </div>
          {boosted.avalanche.payoffOrder.length > 0 && (
            <p className="mt-3 text-xs text-neutral-400">
              Order: {boosted.avalanche.payoffOrder.join(" → ")}
            </p>
          )}
        </div>

        {/* Snowball */}
        <div className="rounded-2xl border border-sky-500/30 bg-sky-950/20 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Snowflake className="h-4 w-4 text-sky-400" />
              <h3 className="text-sm font-bold text-white">
                Snowball (Smallest Balance First)
              </h3>
            </div>
            <span className="rounded-md bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-300">
              Quick Wins
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] text-neutral-400">Debt-free in</p>
              <p className="mt-0.5 text-lg font-extrabold tabular-nums text-white">
                {formatMonths(boosted.snowball.months)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-400">Est. total interest</p>
              <p className="mt-0.5 text-lg font-extrabold tabular-nums text-sky-400">
                {formatAmount(boosted.snowball.totalInterest)}
              </p>
            </div>
          </div>
          {boosted.snowball.payoffOrder.length > 0 && (
            <p className="mt-3 text-xs text-neutral-400">
              Order: {boosted.snowball.payoffOrder.join(" → ")}
            </p>
          )}
        </div>
      </div>

      {/* Bottom insight strip */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-900/60 px-4 py-3 text-xs text-neutral-300">
        {extraMonthly > 0 && monthsSavedByExtra > 0 ? (
          <span>
            Adding <strong>{formatAmount(extraMonthly)}/mo</strong> cuts{" "}
            <strong className="text-emerald-400">
              {formatMonths(monthsSavedByExtra)}
            </strong>{" "}
            off your loans and saves{" "}
            <strong className="text-emerald-400">
              {formatAmount(interestSavedByExtra)}
            </strong>{" "}
            in interest
            {interestSavedByAvalanche > 0
              ? ` (Avalanche saves ${formatAmount(interestSavedByAvalanche)} more than Snowball).`
              : "."}
          </span>
        ) : (
          <span>
            Slide extra monthly payments above to see how much interest and time
            you can cut off your loans.
          </span>
        )}
      </div>
    </section>
  );
}
