"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/Sidebar";
import TransactionSummaryCard from "../../components/TransactionSummaryCard";
import TransactionCard from "../../components/TransactionCard";
import AddTransactionModal from "../../components/AddTransactionModal";
import DeleteTransactionModal from "../../components/DeleteTransactionModal";
import { Transaction, TransactionType } from "../../types/transaction";
import {
  loadTransactions,
  saveTransactions,
} from "../../lib/storage";

type SortOption =
  | "newest"
  | "oldest"
  | "highest"
  | "lowest";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [openModal, setOpenModal] = useState(false);

  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);

  const [deletingTransaction, setDeletingTransaction] =
    useState<Transaction | null>(null);

  const [search, setSearch] = useState("");

  const [typeFilter, setTypeFilter] = useState<
    TransactionType | "All"
  >("All");

  const [sortBy, setSortBy] =
    useState<SortOption>("newest");

  function refreshTransactions() {
    setTransactions(loadTransactions());
  }

  useEffect(() => {
    refreshTransactions();
  }, []);

  function editTransaction(id: string) {
    const transaction = transactions.find(
      (t) => t.id === id
    );

    if (!transaction) return;

    setEditingTransaction(transaction);
    setOpenModal(true);
  }

  function deleteTransaction(id: string) {
    const transaction = transactions.find(
      (t) => t.id === id
    );

    if (!transaction) return;

    setDeletingTransaction(transaction);
  }

  function confirmDelete() {
    if (!deletingTransaction) return;

    const updated = transactions.filter(
      (t) => t.id !== deletingTransaction.id
    );

    saveTransactions(updated);

    setTransactions(updated);

    setDeletingTransaction(null);
  }

  const filteredTransactions = useMemo(() => {
    let list = [...transactions];

    if (typeFilter !== "All") {
      list = list.filter(
        (t) => t.type === typeFilter
      );
    }

    if (search.trim()) {
      const keyword = search.toLowerCase();

      list = list.filter(
        (t) =>
          t.category
            .toLowerCase()
            .includes(keyword) ||
          t.note
            .toLowerCase()
            .includes(keyword)
      );
    }

    switch (sortBy) {
      case "oldest":
        list.sort(
          (a, b) =>
            new Date(a.date).getTime() -
            new Date(b.date).getTime()
        );
        break;

      case "highest":
        list.sort(
          (a, b) => b.amount - a.amount
        );
        break;

      case "lowest":
        list.sort(
          (a, b) => a.amount - b.amount
        );
        break;

      default:
        list.sort(
          (a, b) =>
            new Date(b.date).getTime() -
            new Date(a.date).getTime()
        );
    }

    return list;
  }, [
    transactions,
    search,
    typeFilter,
    sortBy,
  ]);

  const summary = useMemo(() => {
    const income = filteredTransactions
      .filter((t) => t.type === "Income")
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = filteredTransactions
      .filter((t) => t.type === "Expense")
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      income,
      expenses,
      cashflow: income - expenses,
      count: filteredTransactions.length,
    };
  }, [filteredTransactions]);

  return (    <>
      <main className="flex min-h-screen bg-black text-white">
        <Sidebar />

        <div className="flex-1 p-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-bold">
                💳 Transactions
              </h1>

              <p className="mt-3 text-neutral-400">
                Track every income, expense and transfer.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingTransaction(null);
                setOpenModal(true);
              }}
              className="rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
            >
              + Add Transaction
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search category or note..."
              className="rounded-xl bg-neutral-900 border border-neutral-700 p-4 outline-none focus:border-green-500"
            />

            <select
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(
                  e.target.value as
                    | "All"
                    | TransactionType
                )
              }
              className="rounded-xl bg-neutral-900 border border-neutral-700 p-4"
            >
              <option value="All">
                All Types
              </option>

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

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as SortOption
                )
              }
              className="rounded-xl bg-neutral-900 border border-neutral-700 p-4"
            >
              <option value="newest">
                Newest First
              </option>

              <option value="oldest">
                Oldest First
              </option>

              <option value="highest">
                Highest Amount
              </option>

              <option value="lowest">
                Lowest Amount
              </option>
            </select>
          </div>

          <div className="mt-10 grid grid-cols-4 gap-5">
            <TransactionSummaryCard
              title="Income"
              value={`RM ${summary.income.toLocaleString(
                undefined,
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }
              )}`}
              color="green"
            />

            <TransactionSummaryCard
              title="Expenses"
              value={`RM ${summary.expenses.toLocaleString(
                undefined,
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }
              )}`}
              color="red"
            />

            <TransactionSummaryCard
              title="Net Cashflow"
              value={`RM ${summary.cashflow.toLocaleString(
                undefined,
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }
              )}`}
              color="blue"
            />

            <TransactionSummaryCard
              title="Transactions"
              value={summary.count.toString()}
            />
          </div>

          <div className="mt-10">
            <h2 className="mb-5 text-3xl font-bold">
              Recent Transactions
            </h2>

            {filteredTransactions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-700 p-12 text-center text-neutral-400">
                No transactions found.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTransactions.map(
                  (transaction) => (
                    <TransactionCard
                      key={transaction.id}
                      id={transaction.id}
                      category={transaction.category}
                      note={transaction.note}
                      amount={transaction.amount}
                      type={transaction.type}
                      date={transaction.date}
                      onEdit={editTransaction}
                      onDelete={deleteTransaction}
                    />
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <AddTransactionModal
        open={openModal}
        transaction={editingTransaction}
        onClose={() => {
          setOpenModal(false);
          setEditingTransaction(null);
          refreshTransactions();
        }}
      />

      <DeleteTransactionModal
        open={!!deletingTransaction}
        transactionName={
          deletingTransaction?.category ?? ""
        }
        onClose={() =>
          setDeletingTransaction(null)
        }
        onConfirm={confirmDelete}
      />
    </>
  );
}