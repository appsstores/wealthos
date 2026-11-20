"use client";

import { useMemo, useState } from "react";
import AppShell from "../../components/AppShell";
import AccountCard from "../../components/AccountCard";
import AddAccountModal from "../../components/AddAccountModal";
import DeleteAccountModal from "../../components/DeleteAccountModal";
import MoneySummaryCard from "../../components/MoneySummaryCard";
import { useFinance } from "../../hooks/useFinance";
import { formatRM } from "../../lib/finance";
import { Account } from "../../types/account";

type SortOption = "name" | "highest" | "lowest";

export default function MoneyPage() {
  const { accounts, setAccounts } = useFinance();

  const [openModal, setOpenModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [deletingAccount, setDeletingAccount] = useState<Account | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("name");

  function saveAccount(account: Account) {
    setAccounts((prev) => {
      const exists = prev.some((a) => a.id === account.id);
      if (exists) {
        return prev.map((a) => (a.id === account.id ? account : a));
      }
      return [...prev, account];
    });
    setOpenModal(false);
    setEditingAccount(null);
  }

  function editAccount(id: string) {
    const account = accounts.find((a) => a.id === id);
    if (!account) return;
    setEditingAccount(account);
    setOpenModal(true);
  }

  function deleteAccount() {
    if (!deletingAccount) return;
    setAccounts((prev) => prev.filter((a) => a.id !== deletingAccount.id));
    setDeletingAccount(null);
  }

  const summary = useMemo(() => {
    const total = accounts.reduce((sum, a) => sum + a.balance, 0);
    const bank = accounts
      .filter((a) => ["Savings", "Current", "Fixed Deposit"].includes(a.accountType))
      .reduce((sum, a) => sum + a.balance, 0);
    const wallet = accounts
      .filter((a) => ["E-Wallet", "Wallet"].includes(a.accountType))
      .reduce((sum, a) => sum + a.balance, 0);
    const investment = accounts
      .filter((a) => ["Investment", "Crypto"].includes(a.accountType))
      .reduce((sum, a) => sum + a.balance, 0);
    return { total, bank, wallet, investment };
  }, [accounts]);

  const types = useMemo(
    () => [...new Set(accounts.map((a) => a.accountType))],
    [accounts]
  );

  const filtered = useMemo(() => {
    let list = [...accounts];
    if (typeFilter !== "All") {
      list = list.filter((a) => a.accountType === typeFilter);
    }
    if (search.trim()) {
      const keyword = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.bank.toLowerCase().includes(keyword) ||
          a.accountType.toLowerCase().includes(keyword)
      );
    }
    switch (sortBy) {
      case "highest":
        list.sort((a, b) => b.balance - a.balance);
        break;
      case "lowest":
        list.sort((a, b) => a.balance - b.balance);
        break;
      default:
        list.sort((a, b) => a.bank.localeCompare(b.bank));
    }
    return list;
  }, [accounts, search, typeFilter, sortBy]);

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold sm:text-5xl">💰 Money</h1>
            <p className="mt-3 text-neutral-400">
              Manage all your cash, bank accounts and e-wallets.
            </p>
          </div>
          <button
            onClick={() => {
              setEditingAccount(null);
              setOpenModal(true);
            }}
            className="min-h-[48px] shrink-0 rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
          >
            + Add Account
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-5">
          <MoneySummaryCard title="Spendable Money" value={formatRM(summary.total)} />
          <MoneySummaryCard title="Bank Accounts" value={formatRM(summary.bank)} />
          <MoneySummaryCard title="E-Wallets" value={formatRM(summary.wallet)} />
          <MoneySummaryCard title="Investments" value={formatRM(summary.investment)} />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bank or type..."
            className="min-h-[52px] rounded-xl border border-neutral-700 bg-neutral-900 p-4 outline-none focus:border-green-500"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="min-h-[52px] rounded-xl border border-neutral-700 bg-neutral-900 p-4"
          >
            <option value="All">All Types</option>
            {types.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="min-h-[52px] rounded-xl border border-neutral-700 bg-neutral-900 p-4"
          >
            <option value="name">Sort: Name</option>
            <option value="highest">Sort: Highest Balance</option>
            <option value="lowest">Sort: Lowest Balance</option>
          </select>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-10 lg:grid-cols-2">
          {filtered.length === 0 && (
            <p className="rounded-2xl border border-dashed border-neutral-700 p-8 text-center text-neutral-400">
              No accounts found.
            </p>
          )}
          {filtered.map((account) => (
            <AccountCard
              key={account.id}
              id={account.id}
              bank={account.bank}
              accountType={account.accountType}
              balance={formatRM(account.balance)}
              onEdit={editAccount}
              onDelete={() => setDeletingAccount(account)}
            />
          ))}
        </div>
      </div>

      <AddAccountModal
        open={openModal}
        editingAccount={editingAccount}
        onClose={() => {
          setOpenModal(false);
          setEditingAccount(null);
        }}
        onSave={saveAccount}
      />

      <DeleteAccountModal
        open={!!deletingAccount}
        accountName={deletingAccount?.bank ?? ""}
        onClose={() => setDeletingAccount(null)}
        onConfirm={deleteAccount}
      />
    </AppShell>
  );
}
