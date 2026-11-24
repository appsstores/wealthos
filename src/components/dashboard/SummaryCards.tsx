"use client";

import { useEffect, useMemo } from "react";
import {
  Eye,
  EyeOff,
  TrendingUp,
  TrendingDown,
  Wallet,
  CalendarClock,
  Sparkles,
} from "lucide-react";
import {
  monthlyTotals,
  netWorth,
  safeToSpendMetrics,
  totalCreditCardDebt,
  totalLiquidCash,
} from "../../lib/finance";
import { loadMalaysiaWealth } from "../../lib/storage";
import { syncAndroidWidget } from "../../lib/nativeBridge";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import type { useFinance } from "../../hooks/useFinance";

export default function SummaryCards({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const { formatAmount, privacyMode, togglePrivacyMode } = useAppPreferences();

  const summary = useMemo(() => {
    const month = monthlyTotals(finance.transactions);
    const cash = totalLiquidCash(finance.accounts);
    const cardDebt = totalCreditCardDebt(finance.accounts);
    const invested = finance.investments.reduce((s, i) => s + i.currentValue, 0);
    const owed = finance.loans.reduce((s, l) => s + l.balance, 0) + cardDebt;
    const myWealth = loadMalaysiaWealth();
    const safe = safeToSpendMetrics(finance.accounts, finance.bills);

    return {
      netWorth: netWorth(
        finance.accounts,
        finance.investments,
        finance.loans,
        myWealth
      ),
      cash,
      invested,
      owed,
      income: month.income,
      expenses: month.expenses,
      cashflow: month.cashflow,
      savingsRate: month.savingsRate,
      safe,
    };
  }, [finance.accounts, finance.bills, finance.investments, finance.loans, finance.transactions]);

  // Keep Android Home Screen Widget up to date with latest Net Worth & Safe-to-Spend.
  useEffect(() => {
    syncAndroidWidget(
      formatAmount(summary.netWorth),
      `${formatAmount(summary.safe.perDay)}/day`
    );
  }, [formatAmount, summary.netWorth, summary.safe.perDay]);

  return (
    <div className="mt-5 space-y-4 lg:mt-8">
      {/* Hero Net Worth Card */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/60 via-neutral-950 to-cyan-950/40 p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300/80">
              Total Net Worth
            </p>
            <h2 className="mt-2 break-words text-3xl font-extrabold tabular-nums tracking-tight text-white sm:text-5xl">
              {formatAmount(summary.netWorth)}
            </h2>
          </div>

          <button
            type="button"
            onClick={togglePrivacyMode}
            aria-label={privacyMode ? "Show balances" : "Hide balances"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-neutral-300 transition hover:bg-white/10 hover:text-white"
          >
            {privacyMode ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Breakdown pills */}
        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-xs sm:gap-4">
          <div className="min-w-0">
            <p className="text-neutral-400">Cash</p>
            <p className="mt-0.5 truncate font-semibold tabular-nums text-emerald-300 sm:text-sm">
              {formatAmount(summary.cash)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-neutral-400">Investments</p>
            <p className="mt-0.5 truncate font-semibold tabular-nums text-cyan-300 sm:text-sm">
              {formatAmount(summary.invested)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-neutral-400">Loans</p>
            <p className="mt-0.5 truncate font-semibold tabular-nums text-rose-300 sm:text-sm">
              {formatAmount(summary.owed)}
            </p>
          </div>
        </div>

        {/* Safe-to-Spend Daily Highlight */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-medium text-neutral-300">
                Safe to spend today
              </p>
              <p className="text-[11px] text-neutral-500">
                After {formatAmount(summary.safe.unpaidBillsTotal)} unpaid bills ·{" "}
                {summary.safe.daysRemaining}d left this month
              </p>
            </div>
          </div>
          <p className="text-lg font-bold tabular-nums text-emerald-400">
            {formatAmount(summary.safe.perDay)}
            <span className="text-xs font-normal text-neutral-400">/day</span>
          </p>
        </div>
      </div>

      {/* Compact 2x2 KPI Grid — stays 2-up even on phones */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-4 transition hover:border-emerald-500/40 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-neutral-400">Income</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2.5 truncate text-lg font-bold tabular-nums text-emerald-400 sm:text-2xl">
            {formatAmount(summary.income)}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">This month</p>
        </div>

        <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-4 transition hover:border-rose-500/40 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-neutral-400">Expenses</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
              <TrendingDown className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2.5 truncate text-lg font-bold tabular-nums text-rose-400 sm:text-2xl">
            {formatAmount(summary.expenses)}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">This month</p>
        </div>

        <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-4 transition hover:border-amber-500/40 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-neutral-400">Cash Flow</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
              <Wallet className="h-3.5 w-3.5" />
            </span>
          </div>
          <p
            className={`mt-2.5 truncate text-lg font-bold tabular-nums sm:text-2xl ${
              summary.cashflow >= 0 ? "text-amber-300" : "text-rose-400"
            }`}
          >
            {formatAmount(summary.cashflow)}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">
            Savings rate {summary.savingsRate.toFixed(0)}%
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-4 transition hover:border-cyan-500/40 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-neutral-400">Unpaid Bills</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
              <CalendarClock className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2.5 truncate text-lg font-bold tabular-nums text-cyan-300 sm:text-2xl">
            {formatAmount(summary.safe.unpaidBillsTotal)}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">Due this month</p>
        </div>
      </div>
    </div>
  );
}
