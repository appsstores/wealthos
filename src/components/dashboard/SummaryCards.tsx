"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardCard from "../DashboardCard";
import {
  loadAccounts,
  loadTransactions,
} from "../../lib/storage";
import { Account } from "../../types/account";
import { Transaction } from "../../types/transaction";

export default function SummaryCards() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    setAccounts(loadAccounts());
    setTransactions(loadTransactions());
  }, []);

  const summary = useMemo(() => {
    const netWorth = accounts.reduce(
      (sum, account) => sum + account.balance,
      0
    );

    const income = transactions
      .filter((t) => t.type === "Income")
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter((t) => t.type === "Expense")
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      netWorth,
      income,
      expenses,
      cashflow: income - expenses,
    };
  }, [accounts, transactions]);

  return (
    <div className="mt-10 grid grid-cols-2 gap-6">
      <DashboardCard
        title="Net Worth"
        value={`RM ${summary.netWorth.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`}
        subtitle="Across All Accounts"
      />

      <DashboardCard
        title="Income"
        value={`RM ${summary.income.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`}
        subtitle="Recorded Income"
      />

      <DashboardCard
        title="Expenses"
        value={`RM ${summary.expenses.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`}
        subtitle="Recorded Expenses"
      />

      <DashboardCard
        title="Cash Flow"
        value={`RM ${summary.cashflow.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`}
        subtitle="Income - Expenses"
      />
    </div>
  );
}