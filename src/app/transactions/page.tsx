"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { CalendarDays, List, Lock } from "lucide-react";
import AppShell from "../../components/AppShell";
import ProLockCard from "../../components/ProLockCard";
import TransactionCalendar from "../../components/TransactionCalendar";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import TransactionSummaryCard from "../../components/TransactionSummaryCard";
import TransactionCard from "../../components/TransactionCard";
import AddTransactionModal from "../../components/AddTransactionModal";
import DeleteTransactionModal from "../../components/DeleteTransactionModal";
import AddRecurringModal from "../../components/AddRecurringModal";
import ConfirmDeleteModal from "../../components/ConfirmDeleteModal";
import { useFinance } from "../../hooks/useFinance";
import { formatRM } from "../../lib/finance";
import { frequencyLabel } from "../../lib/recurring";
import { downloadTextFile, transactionsToCsv } from "../../lib/export";
import { Transaction, TransactionType } from "../../types/transaction";
import { RecurringTransaction } from "../../types/recurring";

// Statement import reads files in the browser only (pdf.js), so it is
// loaded on demand with no server rendering — see the lazy-loading guide.
const StatementImport = dynamic(
  () => import("../../components/StatementImport"),
  { ssr: false }
);

type SortOption = "newest" | "oldest" | "highest" | "lowest";

export default function TransactionsPage() {
  const router = useRouter();
  const { isPro } = useAppPreferences();
  const {
    accounts,
    transactions,
    recurring,
    setRecurring,
    postRecurringNow,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useFinance();

  const [openModal, setOpenModal] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null);
  const [recurringModal, setRecurringModal] = useState(false);
  const [editingRecurring, setEditingRecurring] = useState<RecurringTransaction | null>(null);
  const [deletingRecurring, setDeletingRecurring] = useState<RecurringTransaction | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TransactionType | "All">("All");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");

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

  function saveRecurring(next: RecurringTransaction) {
    setRecurring((prev) => {
      const exists = prev.some((r) => r.id === next.id);
      return exists
        ? prev.map((r) => (r.id === next.id ? next : r))
        : [...prev, next];
    });
  }

  function handleImport(next: Transaction[]) {
    // Rows come in statement order (oldest first); addTransaction
    // prepends, so the newest ends up first in the list.
    next.forEach((t) => addTransaction(t));
  }

  function exportCsv() {
    if (!isPro) {
      router.push("/pro");
      return;
    }
    const stamp = new Date().toISOString().split("T")[0];
    downloadTextFile(
      `wealthos-transactions-${stamp}.csv`,
      transactionsToCsv(transactions, accounts)
    );
  }

  // Non-Pro users can view the last 30 days (1 month); older entries stay safely archived.
  const freeCutoffDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split("T")[0];
  }, []);

  const { visibleTransactions, hiddenOlderCount } = useMemo(() => {
    if (isPro) {
      return { visibleTransactions: transactions, hiddenOlderCount: 0 };
    }
    const recent = transactions.filter((t) => t.date >= freeCutoffDate);
    return {
      visibleTransactions: recent,
      hiddenOlderCount: transactions.length - recent.length,
    };
  }, [transactions, isPro, freeCutoffDate]);

  const filteredTransactions = useMemo(() => {
    let list = [...visibleTransactions];
    if (typeFilter !== "All") {
      list = list.filter((t) => t.type === typeFilter);
    }
    if (dateFrom) {
      list = list.filter((t) => t.date >= dateFrom);
    }
    if (dateTo) {
      list = list.filter((t) => t.date <= dateTo);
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
  }, [visibleTransactions, search, typeFilter, dateFrom, dateTo, sortBy]);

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
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Transactions</h1>
            <p className="mt-2 text-sm text-neutral-400">
              Track every income, expense and transfer. Switch to Calendar view for daily spending totals.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-neutral-800 bg-neutral-900 p-1">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  viewMode === "list"
                    ? "bg-emerald-600 text-white"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <List className="h-4 w-4" />
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  viewMode === "calendar"
                    ? "bg-emerald-600 text-white"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <CalendarDays className="h-4 w-4" />
                Calendar
              </button>
            </div>
            <button
              onClick={() => setImportOpen(true)}
              className="min-h-[44px] rounded-xl bg-neutral-800 px-4 py-2.5 text-sm font-semibold hover:bg-neutral-700"
            >
              Import
            </button>
            <button
              onClick={exportCsv}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-neutral-800 px-4 py-2.5 text-sm font-semibold hover:bg-neutral-700"
            >
              {!isPro && <Lock className="h-3.5 w-3.5 text-amber-400" />}
              Export CSV
            </button>
            <button
              onClick={() => {
                setEditingTransaction(null);
                setOpenModal(true);
              }}
              className="min-h-[44px] rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold hover:bg-emerald-500"
            >
              + Add
            </button>
          </div>
        </div>

        {!isPro && (
          <div className="mt-5">
            <ProLockCard
              compact
              title={
                hiddenOlderCount > 0
                  ? `${hiddenOlderCount} older transaction${hiddenOlderCount === 1 ? "" : "s"} archived safely`
                  : "Free plan includes the last 1 month (30 days) of history"
              }
              description="Upgrade to WealthOS Pro (one-time) for unlimited multi-month history, past calendar archives, and full CSV/report exports."
            />
          </div>
        )}

        {viewMode === "calendar" && (
          <div className="mt-6">
            <TransactionCalendar
              transactions={visibleTransactions}
              accounts={accounts}
              onEdit={editTransaction}
            />
          </div>
        )}

        {viewMode === "list" && (
          <>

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

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs text-neutral-400">From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="min-h-[42px] rounded-xl border border-neutral-800 bg-neutral-900 px-3 text-xs text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-neutral-400">To</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="min-h-[42px] rounded-xl border border-neutral-800 bg-neutral-900 px-3 text-xs text-white"
            />
          </div>
          {(dateFrom || dateTo || search || typeFilter !== "All") && (
            <button
              type="button"
              onClick={() => {
                setDateFrom("");
                setDateTo("");
                setSearch("");
                setTypeFilter("All");
              }}
              className="rounded-xl border border-neutral-700 px-3 py-2 text-xs font-semibold text-neutral-300 hover:bg-neutral-800"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-5">
          <TransactionSummaryCard title="Income" value={formatRM(summary.income)} color="green" />
          <TransactionSummaryCard title="Expenses" value={formatRM(summary.expenses)} color="red" />
          <TransactionSummaryCard title="Net Cashflow" value={formatRM(summary.cashflow)} color="blue" />
          <TransactionSummaryCard title="Transactions" value={summary.count.toString()} />
        </div>

        <div className="mt-6 lg:mt-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">🔁 Recurring</h2>
              <p className="mt-1 text-sm text-neutral-400">
                Salary, rent, subscriptions — posted automatically on the due date.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingRecurring(null);
                setRecurringModal(true);
              }}
              className="min-h-[48px] shrink-0 rounded-xl bg-neutral-800 px-5 py-3 font-semibold hover:bg-neutral-700"
            >
              + Add Recurring
            </button>
          </div>
          <div className="mt-4 space-y-4">
            {recurring.length === 0 && (
              <p className="rounded-2xl border border-dashed border-neutral-700 p-8 text-center text-neutral-400">
                No recurring transactions yet.
              </p>
            )}
            {recurring.map((rule) => (
              <div
                key={rule.id}
                className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words text-xl font-bold">
                      {rule.category}
                      {rule.note ? ` · ${rule.note}` : ""}
                    </h3>
                    <p className="mt-1 text-sm text-neutral-400">
                      {rule.type} · {formatRM(rule.amount)} ·{" "}
                      {frequencyLabel(rule.frequency)} · next due{" "}
                      {rule.nextDueDate}
                      {rule.active ? "" : " · paused"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      rule.type === "Income"
                        ? "bg-green-500/20 text-green-400"
                        : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {rule.type}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    onClick={() => postRecurringNow(rule)}
                    className="min-h-[44px] rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold hover:bg-green-500"
                  >
                    Post now
                  </button>
                  <button
                    onClick={() =>
                      saveRecurring({ ...rule, active: !rule.active })
                    }
                    className="min-h-[44px] rounded-xl bg-neutral-800 px-4 py-2 text-sm font-semibold hover:bg-neutral-700"
                  >
                    {rule.active ? "Pause" : "Resume"}
                  </button>
                  <button
                    onClick={() => {
                      setEditingRecurring(rule);
                      setRecurringModal(true);
                    }}
                    className="min-h-[44px] rounded-xl bg-neutral-800 px-4 py-2 text-sm font-semibold hover:bg-neutral-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeletingRecurring(rule)}
                    className="min-h-[44px] rounded-xl bg-red-600/20 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-600/30"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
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
          </>
        )}
      </div>

      <StatementImport
        open={importOpen}
        accounts={accounts}
        transactions={transactions}
        onImport={handleImport}
        onClose={() => setImportOpen(false)}
      />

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

      <AddRecurringModal
        open={recurringModal}
        rule={editingRecurring}
        accounts={accounts}
        onSave={saveRecurring}
        onClose={() => {
          setRecurringModal(false);
          setEditingRecurring(null);
        }}
      />

      <ConfirmDeleteModal
        open={!!deletingRecurring}
        accountName={deletingRecurring?.category ?? ""}
        onCancel={() => setDeletingRecurring(null)}
        onConfirm={() => {
          if (!deletingRecurring) return;
          setRecurring((prev) =>
            prev.filter((r) => r.id !== deletingRecurring.id)
          );
          setDeletingRecurring(null);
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
