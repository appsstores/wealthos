"use client";

import { useMemo } from "react";
import { formatRM, lastMonthsCashflow } from "../../lib/finance";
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
  const data = useMemo(
    () => lastMonthsCashflow(finance.transactions, 6),
    [finance.transactions]
  );

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-green-500 sm:p-6">
      <h2 className="text-xl font-bold sm:text-2xl">Cashflow — last 6 months</h2>
      <p className="mt-2 text-sm text-neutral-400 sm:text-base">
        Income vs expenses, month by month.
      </p>

      <div className="mt-6 h-[280px] sm:h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
          >
            <CartesianGrid stroke="#262626" vertical={false} />
            <XAxis
              dataKey="month"
              stroke="#888"
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#888"
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) =>
                value >= 1000 ? `${Math.round(value / 1000)}k` : `${value}`
              }
            />
            <Tooltip
              cursor={{ fill: "#171717" }}
              contentStyle={{
                background: "#171717",
                border: "1px solid #404040",
                borderRadius: 12,
                color: "white",
              }}
              formatter={(value) => formatRM(Number(value))}
            />
            <Legend />
            <Bar dataKey="income" name="Income" fill="#22c55e" radius={[8, 8, 0, 0]} />
            <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
