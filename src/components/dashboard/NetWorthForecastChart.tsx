"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { TrendingUp } from "lucide-react";
import ProLockCard from "../ProLockCard";
import {
  netWorth,
  netWorthHistoryAndForecast,
} from "../../lib/finance";
import { loadMalaysiaWealth } from "../../lib/storage";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import type { useFinance } from "../../hooks/useFinance";

const BOOST_PRESETS = [0, 200, 500, 1000];

export default function NetWorthForecastChart({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const { formatAmount, privacyMode, currencySymbol, isPro } = useAppPreferences();
  const [extraSavings, setExtraSavings] = useState(0);
  const [horizonMonths, setHorizonMonths] = useState<6 | 12>(12);

  const forecast = useMemo(() => {
    const myWealth = loadMalaysiaWealth();
    const current = netWorth(
      finance.accounts,
      finance.investments,
      finance.loans,
      myWealth
    );
    return netWorthHistoryAndForecast(
      current,
      finance.transactions,
      horizonMonths,
      extraSavings
    );
  }, [
    finance.accounts,
    finance.investments,
    finance.loans,
    finance.transactions,
    horizonMonths,
    extraSavings,
  ]);

  if (!isPro) {
    return (
      <div className="flex flex-col justify-between rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5 sm:p-6">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            <h2 className="text-lg font-bold sm:text-xl">
              Net Worth History &amp; 12-Month Forecast
            </h2>
          </div>
          <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
            Multi-month wealth history and 6M / 12M savings forecasts are part
            of WealthOS Pro.
          </p>
        </div>
        <div className="mt-5">
          <ProLockCard
            compact
            title="Unlock 6M & 12M Net Worth Projections"
            description="See how your net worth grows over time and simulate extra monthly savings."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            <h2 className="text-lg font-bold sm:text-xl">
              Net Worth Trend &amp; {horizonMonths}-Month Forecast
            </h2>
          </div>
          <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
            Projected in {horizonMonths} months:{" "}
            <strong className="text-cyan-300 tabular-nums">
              {formatAmount(forecast.projectedEndNetWorth)}
            </strong>
          </p>
        </div>

        {/* Horizon + Extra savings what-if pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="mr-1 inline-flex rounded-lg border border-neutral-800 bg-neutral-900 p-0.5">
            {([6, 12] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setHorizonMonths(m)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                  horizonMonths === m
                    ? "bg-emerald-500 text-black"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                {m}M
              </button>
            ))}
          </div>
          <span className="text-[11px] text-neutral-500">Save extra:</span>
          {BOOST_PRESETS.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setExtraSavings(val)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                extraSavings === val
                  ? "bg-cyan-500 text-black"
                  : "border border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white"
              }`}
            >
              {val === 0 ? "Current" : `+${currencySymbol}${val}`}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 h-[220px] sm:h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={forecast.points}
            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="nwActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="nwProj" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1f1f23" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="#71717a"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#71717a"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) =>
                privacyMode
                  ? "••"
                  : Math.abs(v) >= 1000
                    ? `${Math.round(v / 1000)}k`
                    : `${v}`
              }
            />
            <Tooltip
              contentStyle={{
                background: "#09090b",
                border: "1px solid #27272a",
                borderRadius: 12,
                color: "#fff",
                fontSize: 12,
              }}
              formatter={(value, name) => [
                formatAmount(Number(value)),
                name === "actual" ? "Actual Net Worth" : "Projected Net Worth",
              ]}
            />
            <Area
              type="monotone"
              dataKey="actual"
              stroke="#10b981"
              strokeWidth={2.5}
              fill="url(#nwActual)"
              connectNulls
            />
            <Area
              type="monotone"
              dataKey="projected"
              stroke="#22d3ee"
              strokeWidth={2}
              strokeDasharray="5 5"
              fill="url(#nwProj)"
              connectNulls
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
