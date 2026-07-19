"use client";

import { useEffect, useState } from "react";
import { loadTransactions } from "../../lib/storage";
import { Transaction } from "../../types/transaction";

export default function RecentTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const data = loadTransactions();

    setTransactions(data.slice(0, 5));
  }, []);

  return (
    <div className="mt-10 rounded-2xl border border-neutral-800 bg-neutral-900 p-6">

      <h2 className="text-2xl font-bold">
        Recent Transactions
      </h2>

      <p className="mt-2 text-neutral-400">
        Your latest financial activity.
      </p>

      <div className="mt-6 space-y-4">

        {transactions.length === 0 && (
          <p className="text-neutral-500">
            No transactions yet.
          </p>
        )}

        {transactions.map((transaction) => {
          const amountColor =
            transaction.type === "Income"
              ? "text-green-400"
              : transaction.type === "Expense"
              ? "text-red-400"
              : "text-sky-400";

          const prefix =
            transaction.type === "Income"
              ? "+"
              : transaction.type === "Expense"
              ? "-"
              : "";

          return (
            <div
              key={transaction.id}
              className="flex items-center justify-between border-b border-neutral-800 pb-3 last:border-0"
            >
              <div>
                <h3 className="font-semibold">
                  {transaction.category}
                </h3>

                <p className="text-sm text-neutral-500">
                  {transaction.note || transaction.date}
                </p>
              </div>

              <p
                className={`text-lg font-bold ${amountColor}`}
              >
                {prefix}RM{" "}
                {transaction.amount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
          );
        })}

      </div>

    </div>
  );
}