"use client";

import { useCallback, useEffect, useState } from "react";
import { Transaction } from "../types/transaction";
import { Bill } from "../types/bill";
import { Loan } from "../types/loan";
import {
  applyTransactionEffect,
  loadAccounts,
  loadBills,
  loadBudgets,
  loadGoals,
  loadInvestments,
  loadLoans,
  loadTransactions,
  saveAccounts,
  saveBills,
  saveBudgets,
  saveGoals,
  saveInvestments,
  saveLoans,
  saveTransactions,
} from "../lib/storage";
import { currentMonthKey } from "../lib/finance";

/**
 * One hook for all of WealthOS's data. Each collection is loaded from
 * localStorage once on mount and saved back on every change, so data
 * survives a refresh. Transaction changes also move account balances.
 */
export function useCollection<T>(
  load: () => T[],
  save: (items: T[]) => void
) {
  const [items, setItems] = useState<T[]>([]);
  // Only save after the first load has landed — otherwise the empty
  // initial state would overwrite the user's saved data on mount.
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Hydrating from localStorage after mount is the intended use of
    // this effect: the server render has no access to stored data.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(load());
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    save(items);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, hydrated]);

  return [items, setItems] as const;
}

export function useFinance() {
  const [accounts, setAccounts] = useCollection(loadAccounts, saveAccounts);
  const [transactions, setTransactions] = useCollection(
    loadTransactions,
    saveTransactions
  );
  const [bills, setBills] = useCollection(loadBills, saveBills);
  const [investments, setInvestments] = useCollection(
    loadInvestments,
    saveInvestments
  );
  const [loans, setLoans] = useCollection(loadLoans, saveLoans);
  const [budgets, setBudgets] = useCollection(loadBudgets, saveBudgets);
  const [goals, setGoals] = useCollection(loadGoals, saveGoals);

  const addTransaction = useCallback(
    (transaction: Transaction) => {
      setTransactions((prev) => [transaction, ...prev]);
      setAccounts((prev) => applyTransactionEffect(prev, transaction, 1));
    },
    [setAccounts, setTransactions]
  );

  const updateTransaction = useCallback(
    (oldTransaction: Transaction, next: Transaction) => {
      setTransactions((prev) =>
        prev.map((t) => (t.id === next.id ? next : t))
      );
      setAccounts((prev) =>
        applyTransactionEffect(
          applyTransactionEffect(prev, oldTransaction, -1),
          next,
          1
        )
      );
    },
    [setAccounts, setTransactions]
  );

  const deleteTransaction = useCallback(
    (transaction: Transaction) => {
      setTransactions((prev) => prev.filter((t) => t.id !== transaction.id));
      setAccounts((prev) =>
        applyTransactionEffect(prev, transaction, -1)
      );
    },
    [setAccounts, setTransactions]
  );

  /** Mark a bill paid: records the expense and deducts it from the account. */
  const markBillPaid = useCallback(
    (bill: Bill) => {
      const month = currentMonthKey();
      const expense: Transaction = {
        id: crypto.randomUUID(),
        type: "Expense",
        accountId: bill.accountId,
        category: bill.category,
        amount: bill.amount,
        note: bill.name,
        date: new Date().toISOString().split("T")[0],
      };
      setBills((prev) =>
        prev.map((b) => (b.id === bill.id ? { ...b, paidMonth: month } : b))
      );
      addTransaction(expense);
    },
    [addTransaction, setBills]
  );

  /** Record a loan payment: reduces the loan balance and posts the expense. */
  const recordLoanPayment = useCallback(
    (loan: Loan, accountId: string, amount?: number) => {
      const payment = amount ?? loan.monthlyPayment;
      const expense: Transaction = {
        id: crypto.randomUUID(),
        type: "Expense",
        accountId,
        category: "Bills",
        amount: payment,
        note: `Loan payment — ${loan.name}`,
        date: new Date().toISOString().split("T")[0],
      };
      setLoans((prev) =>
        prev.map((l) =>
          l.id === loan.id
            ? { ...l, balance: Math.max(0, l.balance - payment) }
            : l
        )
      );
      addTransaction(expense);
    },
    [addTransaction, setLoans]
  );

  return {
    accounts,
    setAccounts,
    transactions,
    setTransactions,
    bills,
    setBills,
    investments,
    setInvestments,
    loans,
    setLoans,
    budgets,
    setBudgets,
    goals,
    setGoals,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    markBillPaid,
    recordLoanPayment,
  };
}
