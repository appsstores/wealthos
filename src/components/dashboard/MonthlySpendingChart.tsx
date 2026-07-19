"use client";

import { useEffect, useMemo, useState } from "react";
import { loadTransactions } from "../../lib/storage";
import { Transaction } from "../../types/transaction";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function MonthlySpendingChart() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    setTransactions(loadTransactions());
  }, []);

  const data = useMemo(() => {
    const months = [
      "Jan","Feb","Mar","Apr","May","Jun",
      "Jul","Aug","Sep","Oct","Nov","Dec",
    ];

    const totals = months.map(month => ({
      month,
      amount: 0,
    }));

    transactions
      .filter(t => t.type === "Expense")
      .forEach(t => {
        const month = new Date(t.date).getMonth();
        totals[month].amount += t.amount;
      });

    return totals;
  }, [transactions]);

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 hover:border-green-500 transition">

      <h2 className="text-2xl font-bold">
        Monthly Spending
      </h2>

      <p className="mt-2 text-neutral-400">
        Expense trend throughout the year.
      </p>

      <div className="mt-8 h-[320px]">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart
            data={data}
            margin={{
              top: 10,
              right: 15,
              left: -15,
              bottom: 0,
            }}
          >

            <CartesianGrid
              stroke="#262626"
              vertical={false}
            />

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
            />

            <Tooltip
              cursor={{
                fill: "#171717",
              }}
              contentStyle={{
                background: "#171717",
                border: "1px solid #404040",
                borderRadius: 12,
                color: "white",
              }}
            />

            <Bar
              dataKey="amount"
              fill="#22c55e"
              radius={[8,8,0,0]}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
}