"use client";

import { useEffect, useMemo, useState } from "react";
import {
  loadAccounts,
  loadTransactions,
  saveTransactions,
} from "../lib/storage";
import {
  Transaction,
  TransactionType,
} from "../types/transaction";
import {
  incomeCategories,
  expenseCategories,
} from "../data/categories";

interface AddTransactionModalProps {
  open: boolean;
  transaction: Transaction | null;
  onClose: () => void;
}

export default function AddTransactionModal({
  open,
  transaction,
  onClose,
}: AddTransactionModalProps) {
  const [accounts, setAccounts] = useState(loadAccounts());

  const [type, setType] =
    useState<TransactionType>("Expense");

  const [accountId, setAccountId] = useState("");

  const [category, setCategory] = useState("");

  const [amount, setAmount] = useState("");

  const [date, setDate] = useState("");

  const [note, setNote] = useState("");

  useEffect(() => {
    setAccounts(loadAccounts());
  }, [open]);

  const categories = useMemo(() => {
    if (type === "Income") {
      return incomeCategories;
    }

    if (type === "Expense") {
      return expenseCategories;
    }

    return [];
  }, [type]);

  useEffect(() => {
    if (!open) return;

    if (transaction) {
      setType(transaction.type);
      setAccountId(transaction.accountId);
      setCategory(transaction.category);
      setAmount(transaction.amount.toString());
      setDate(transaction.date);
      setNote(transaction.note);
      return;
    }

    const loadedAccounts = loadAccounts();

    setType("Expense");

    setAccountId(
      loadedAccounts.length > 0
        ? loadedAccounts[0].id
        : ""
    );

    setCategory(expenseCategories[0]);

    setAmount("");

    setDate(
      new Date().toISOString().split("T")[0]
    );

    setNote("");
  }, [open, transaction]);

  useEffect(() => {
    if (!open) return;

    if (transaction) return;

    if (type === "Expense") {
      setCategory(expenseCategories[0]);
    } else if (type === "Income") {
      setCategory(incomeCategories[0]);
    } else {
      setCategory("");
    }
  }, [type]);

  if (!open) return null;

  function handleSave() {
    if (!category && type !== "Transfer") {
      return;
    }

    const value = Number(amount);

    if (isNaN(value) || value <= 0) {
      return;
    }

    const transactions = loadTransactions();

    if (transaction) {
      const updated = transactions.map((t) =>
        t.id === transaction.id
          ? {
              ...t,
              type,
              accountId,
              category,
              amount: value,
              note: note.trim(),
              date,
            }
          : t
      );

      saveTransactions(updated);
    } else {
      const newTransaction: Transaction = {
        id: crypto.randomUUID(),
        type,
        accountId,
        category,
        amount: value,
        note: note.trim(),
        date,
      };

      saveTransactions([
        newTransaction,
        ...transactions,
      ]);
    }

    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="w-[600px] rounded-2xl border border-neutral-700 bg-neutral-900 p-8">

        <h2 className="text-4xl font-bold">
          {transaction
            ? "Edit Transaction"
            : "Add Transaction"}
        </h2>

        <p className="mt-2 text-neutral-400">
          Record an income, expense or transfer.
        </p>

        <div className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block">
              Type
            </label>

            <select
              value={type}
              onChange={(e) =>
                setType(
                  e.target.value as TransactionType
                )
              }
              className="w-full rounded-xl bg-neutral-800 p-4"
            >
              <option value="Income">
                Income
              </option>

              <option value="Expense">
                Expense
              </option>

              <option value="Transfer">
                Transfer
              </option>
            </select>
          </div>

          <div>
            <label className="mb-2 block">
              Account
            </label>

            <select
              value={accountId}
              onChange={(e) =>
                setAccountId(e.target.value)
              }
              className="w-full rounded-xl bg-neutral-800 p-4"
            >
              {accounts.map((account) => (
                <option
                  key={account.id}
                  value={account.id}
                >
                  {account.bank} • {account.accountType}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block">
              Category
            </label>

            {type === "Transfer" ? (
              <input
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value)
                }
                className="w-full rounded-xl bg-neutral-800 p-4"
                placeholder="Transfer"
              />
            ) : (
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value)
                }
                className="w-full rounded-xl bg-neutral-800 p-4"
              >
                {categories.map((item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="mb-2 block">
              Amount
            </label>

            <input
              type="number"
              value={amount}
              onChange={(e) =>
                setAmount(e.target.value)
              }
              className="w-full rounded-xl bg-neutral-800 p-4"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="mb-2 block">
              Date
            </label>

            <input
              type="date"
              value={date}
              onChange={(e) =>
                setDate(e.target.value)
              }
              className="w-full rounded-xl bg-neutral-800 p-4"
            />
          </div>

          <div>
            <label className="mb-2 block">
              Note
            </label>

            <textarea
              rows={3}
              value={note}
              onChange={(e) =>
                setNote(e.target.value)
              }
              className="w-full rounded-xl bg-neutral-800 p-4"
              placeholder="Optional notes..."
            />
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-4">
          <button
            onClick={onClose}
            className="rounded-xl bg-neutral-700 px-6 py-3 hover:bg-neutral-600"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="rounded-xl bg-green-600 px-6 py-3 font-semibold hover:bg-green-500"
          >
            {transaction
              ? "Update Transaction"
              : "Save Transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}