"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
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
  const { formatAmount, privacyMode, isPro } = useAppPreferences();

  const data = useMemo(
    () => lastMonthsCashflow(finance.transactions, isPro ? 6 : 1),
    [finance.transactions, isPro]
  );

  return (
    <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5 transition hover:border-neutral-700 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold sm:text-xl">
            {isPro ? "6-Month Cashflow" : "This Month's Cashflow"}
          </h2>
          <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
            {isPro
              ? "Income vs expenses, month by month."
              : "Free shows current month. Unlock Pro for 6-month history."}
          </p>
        </div>
        {!isPro && (
          <Link
            href="/pro"
            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-500/25"
          >
            <Lock className="h-3 w-3" />
            6M Pro
          </Link>
        )}
      </div>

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
