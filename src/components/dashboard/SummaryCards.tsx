"use client";

import { useMemo } from "react";
import DashboardCard from "../DashboardCard";
import { formatRM, monthlyTotals, netWorth } from "../../lib/finance";
import type { useFinance } from "../../hooks/useFinance";

export default function SummaryCards({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const summary = useMemo(() => {
    const month = monthlyTotals(finance.transactions);
    return {
      netWorth: netWorth(
        finance.accounts,
        finance.investments,
        finance.loans
      ),
      income: month.income,
      expenses: month.expenses,
      cashflow: month.cashflow,
      savingsRate: month.savingsRate,
    };
  }, [finance]);

  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:gap-6">
      <DashboardCard
        title="Net Worth"
        value={formatRM(summary.netWorth)}
        subtitle="Cash + investments − loans"
        accent="cyan"
      />

      <DashboardCard
        title="Income (this month)"
        value={formatRM(summary.income)}
        subtitle="Recorded income"
        accent="green"
      />

      <DashboardCard
        title="Expenses (this month)"
        value={formatRM(summary.expenses)}
        subtitle="Recorded expenses"
        accent="rose"
      />

      <DashboardCard
        title="Cash Flow (this month)"
        value={formatRM(summary.cashflow)}
        subtitle={`Savings rate ${summary.savingsRate.toFixed(0)}%`}
        accent={summary.cashflow >= 0 ? "amber" : "rose"}
      />
    </div>
  );
}
