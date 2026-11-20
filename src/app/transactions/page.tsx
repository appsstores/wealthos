"use client";

import { useMemo, useState } from "react";
import AppShell from "../../components/AppShell";
import TransactionSummaryCard from "../../components/TransactionSummaryCard";
import TransactionCard from "../../components/TransactionCard";
import AddTransactionModal from "../../components/AddTransactionModal";
import DeleteTransactionModal from "../../components/DeleteTransactionModal";
import { useFinance } from "../../hooks/useFinance";
import { formatRM } from "../../lib/finance";
import { Transaction, TransactionType } from "../../types/transaction";

type SortOption = "newest" | "oldest" | "highest" | "lowest";

export default function TransactionsPage() {
  const { accounts, transactions, addTransaction, updateTransaction, deleteTransaction } =
    useFinance();

  const [openModal, setOpenModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TransactionType | "All">("All");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  function editTransaction(id: string) {
    const transaction = transactions.find((t) => t.id === id);
    if (!transaction) return;
    setEditingTransaction(transaction);
    setOpenModal(true);
  }

  function confirmDelete() {
    if (!deletingTransaction) return;
    deleteTransaction(deletingTransaction);
    setDeletingTransaction(null);
  }

  function handleSave(next: Transaction, previous: Transaction | null) {
    if (previous) updateTransaction(previous, next);
    else addTransaction(next);
  }

  const filteredTransactions = useMemo(() => {
    let list = [...transactions];
    if (typeFilter !== "All") {
      list = list.filter((t) => t.type === typeFilter);
    }
    if (search.trim()) {
      const keyword = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.category.toLowerCase().includes(keyword) ||
          t.note.toLowerCase().includes(keyword)
      );
    }
    switch (sortBy) {
      case "oldest":
        list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        break;
      case "highest":
        list.sort((a, b) => b.amount - a.amount);
        break;
      case "lowest":
        list.sort((a, b) => a.amount - b.amount);
        break;
      default:
        list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
    return list;
  }, [transactions, search, typeFilter, sortBy]);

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

  const accountName = (id: string) =>
    accounts.find((a) => a.id === id)?.bank ?? "";

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold sm:text-5xl">💳 Transactions</h1>
            <p className="mt-3 text-neutral-400">
              Track every income, expense and transfer. Balances update automatically.
            </p>
          </div>
          <button
            onClick={() => {
              setEditingTransaction(null);
              setOpenModal(true);
            }}
            className="min-h-[48px] shrink-0 rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
          >
            + Add Transaction
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search category or note..."
            className="min-h-[52px] rounded-xl border border-neutral-700 bg-neutral-900 p-4 outline-none focus:border-green-500"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TransactionType | "All")}
            className="min-h-[52px] rounded-xl border border-neutral-700 bg-neutral-900 p-4"
          >
            <option value="All">All Types</option>
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
            <option value="Transfer">Transfer</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="min-h-[52px] rounded-xl border border-neutral-700 bg-neutral-900 p-4"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Amount</option>
            <option value="lowest">Lowest Amount</option>
          </select>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-5">
          <TransactionSummaryCard title="Income" value={formatRM(summary.income)} color="green" />
          <TransactionSummaryCard title="Expenses" value={formatRM(summary.expenses)} color="red" />
          <TransactionSummaryCard title="Net Cashflow" value={formatRM(summary.cashflow)} color="blue" />
          <TransactionSummaryCard title="Transactions" value={summary.count.toString()} />
        </div>

        <div className="mt-6 lg:mt-10">
          <h2 className="mb-5 text-2xl font-bold sm:text-3xl">Recent Transactions</h2>
          {filteredTransactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-700 p-12 text-center text-neutral-400">
              No transactions found.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTransactions.map((transaction) => (
                <TransactionCard
                  key={transaction.id}
                  id={transaction.id}
                  category={transaction.category}
                  note={
                    transaction.note ||
                    (accountName(transaction.accountId) &&
                      `${accountName(transaction.accountId)} · ${transaction.date}`) ||
                    transaction.date
                  }
                  amount={transaction.amount}
                  type={transaction.type}
                  date={transaction.date}
                  onEdit={editTransaction}
                  onDelete={(id) => {
                    const found = transactions.find((t) => t.id === id);
                    if (found) setDeletingTransaction(found);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <AddTransactionModal
        open={openModal}
        transaction={editingTransaction}
        accounts={accounts}
        onSave={handleSave}
        onClose={() => {
          setOpenModal(false);
          setEditingTransaction(null);
        }}
      />

      <DeleteTransactionModal
        open={!!deletingTransaction}
        transactionName={deletingTransaction?.category ?? ""}
        onClose={() => setDeletingTransaction(null)}
        onConfirm={confirmDelete}
      />
    </AppShell>
  );
}
