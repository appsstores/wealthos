"use client";

import { useMemo } from "react";
import { lastMonthsCashflow } from "../../lib/finance";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import type { useFinance } from "../../hooks/useFinance";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

export default function MonthlySpendingChart({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const { formatAmount, privacyMode } = useAppPreferences();

  const data = useMemo(
    () => lastMonthsCashflow(finance.transactions, 6),
    [finance.transactions]
  );

  return (
    <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5 transition hover:border-neutral-700 sm:p-6">
      <h2 className="text-lg font-bold sm:text-xl">6-Month Cashflow</h2>
      <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
        Income vs expenses, month by month.
      </p>

      <div className="mt-5 h-[240px] sm:h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
          >
            <CartesianGrid stroke="#1f1f23" vertical={false} />
            <XAxis
              dataKey="month"
              stroke="#71717a"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#71717a"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) =>
                privacyMode
                  ? "••"
                  : value >= 1000
                    ? `${Math.round(value / 1000)}k`
                    : `${value}`
              }
            />
            <Tooltip
              cursor={{ fill: "#18181b" }}
              contentStyle={{
                background: "#09090b",
                border: "1px solid #27272a",
                borderRadius: 12,
                color: "white",
                fontSize: 12,
              }}
              formatter={(value) => formatAmount(Number(value))}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar
              dataKey="income"
              name="Income"
              fill="#10b981"
              radius={[6, 6, 0, 0]}
            />
            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="#f43f5e"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
