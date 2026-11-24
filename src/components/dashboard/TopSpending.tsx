"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { spendingByCategory } from "../../lib/finance";
import { getCategoryMeta } from "../../lib/categoryIcons";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import type { useFinance } from "../../hooks/useFinance";

export default function TopSpending({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const { formatAmount } = useAppPreferences();

  const spending = useMemo(
    () => spendingByCategory(finance.transactions).slice(0, 6),
    [finance.transactions]
  );

  const totalSpent = useMemo(
    () => spending.reduce((sum, item) => sum + item.amount, 0),
    [spending]
  );

  const highest = spending.length > 0 ? spending[0].amount : 1;

  return (
    <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5 transition hover:border-neutral-700 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold sm:text-xl">Spending Breakdown</h2>
          <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
            Top expense categories this month.
          </p>
        </div>
        {totalSpent > 0 && (
          <span className="rounded-lg bg-neutral-900 px-2.5 py-1 text-xs font-semibold tabular-nums text-rose-400">
            {formatAmount(totalSpent)}
          </span>
        )}
      </div>

      {spending.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-neutral-800 py-8 text-center text-sm text-neutral-500">
          No expenses recorded this month yet. Tap + to log one.
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-[170px_1fr]">
          {/* Donut chart */}
          <div className="mx-auto h-[170px] w-[170px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={spending}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius={50}
                  outerRadius={76}
                  paddingAngle={3}
                  stroke="none"
                >
                  {spending.map((item) => {
                    const meta = getCategoryMeta(item.category);
                    return (
                      <Cell key={item.category} fill={meta.chartHex} />
                    );
                  })}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "#0a0a0c",
                    border: "1px solid #262626",
                    borderRadius: 12,
                    color: "#fff",
                    fontSize: 12,
                  }}
                  formatter={(value) => formatAmount(Number(value))}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Ranked category bars */}
          <div className="space-y-3.5">
            {spending.map(({ category, amount }) => {
              const meta = getCategoryMeta(category);
              const Icon = meta.icon;
              const share =
                totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;

              return (
                <div key={category}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.bg} ${meta.color}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="truncate text-sm font-medium text-neutral-200">
                        {category}
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        {share}%
                      </span>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-neutral-200">
                      {formatAmount(amount)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-neutral-900">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(amount / highest) * 100}%`,
                        backgroundColor: meta.chartHex,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
