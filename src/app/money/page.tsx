"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "../../components/Sidebar";
import AccountCard from "../../components/AccountCard";
import AddAccountModal from "../../components/AddAccountModal";
import DeleteAccountModal from "../../components/DeleteAccountModal";
import MoneySummaryCard from "../../components/MoneySummaryCard";
import {
  loadAccounts,
  saveAccounts,
} from "../../lib/storage";
import { Account } from "../../types/account";

export default function MoneyPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);

  const [openModal, setOpenModal] = useState(false);

  const [editingAccount, setEditingAccount] =
    useState<Account | null>(null);

  const [deletingAccount, setDeletingAccount] =
    useState<Account | null>(null);

  const loaded = useRef(false);
  const firstSave = useRef(true);

  useEffect(() => {
    const storedAccounts = loadAccounts();

    setAccounts(storedAccounts);

    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;

    if (firstSave.current) {
      firstSave.current = false;
      return;
    }

    saveAccounts(accounts);
  }, [accounts]);

  function saveAccount(account: Account) {
    setAccounts((prev) => {
      const exists = prev.some(
        (a) => a.id === account.id
      );

      if (exists) {
        return prev.map((a) =>
          a.id === account.id ? account : a
        );
      }

      return [...prev, account];
    });

    setOpenModal(false);
    setEditingAccount(null);
  }

  function editAccount(id: string) {
    const account = accounts.find(
      (a) => a.id === id
    );

    if (!account) return;

    setEditingAccount(account);
    setOpenModal(true);
  }

  function deleteAccount() {
    if (!deletingAccount) return;

    setAccounts((prev) =>
      prev.filter(
        (a) => a.id !== deletingAccount.id
      )
    );

    setDeletingAccount(null);
  }

  const summary = useMemo(() => {
    const total = accounts.reduce(
      (sum, account) =>
        sum + account.balance,
      0
    );

    const bank = accounts
      .filter((a) =>
        [
          "Savings",
          "Current",
          "Fixed Deposit",
        ].includes(a.accountType)
      )
      .reduce(
        (sum, a) => sum + a.balance,
        0
      );

    const wallet = accounts
      .filter((a) =>
        [
          "E-Wallet",
          "Wallet",
        ].includes(a.accountType)
      )
      .reduce(
        (sum, a) => sum + a.balance,
        0
      );

    const investment = accounts
      .filter((a) =>
        [
          "Investment",
          "Crypto",
        ].includes(a.accountType)
      )
      .reduce(
        (sum, a) => sum + a.balance,
        0
      );

    return {
      total,
      bank,
      wallet,
      investment,
    };
  }, [accounts]);

  return (    <main className="flex min-h-screen bg-black text-white">
      <Sidebar />

      <div className="flex-1 p-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-5xl font-bold">
              💰 Money
            </h1>

            <p className="mt-3 text-neutral-400">
              Manage all your cash, bank accounts and e-wallets.
            </p>
          </div>

          <button
            onClick={() => {
              setEditingAccount(null);
              setOpenModal(true);
            }}
            className="rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
          >
            + Add Account
          </button>
        </div>

        <div className="mt-10 grid grid-cols-4 gap-5">
          <MoneySummaryCard
            title="Spendable Money"
            value={`RM ${summary.total.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`}
          />

          <MoneySummaryCard
            title="Bank Accounts"
            value={`RM ${summary.bank.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`}
          />

          <MoneySummaryCard
            title="E-Wallets"
            value={`RM ${summary.wallet.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`}
          />

          <MoneySummaryCard
            title="Investments"
            value={`RM ${summary.investment.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`}
          />
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              id={account.id}
              bank={account.bank}
              accountType={account.accountType}
              balance={`RM ${account.balance.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`}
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
    </main>
  );
}