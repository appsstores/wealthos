"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/Sidebar";
import AccountCard from "../../components/AccountCard";
import AddAccountModal from "../../components/AddAccountModal";
import MoneySummaryCard from "../../components/MoneySummaryCard";
import { defaultAccounts } from "../../data/accounts";
import { Account } from "../../types/account";

export default function MoneyPage() {
  const [openModal, setOpenModal] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    const savedAccounts = localStorage.getItem("wealthos_accounts");

    if (savedAccounts) {
      setAccounts(JSON.parse(savedAccounts));
    } else {
      setAccounts(defaultAccounts);
    }
  }, []);

  useEffect(() => {
    if (accounts.length > 0) {
      localStorage.setItem(
        "wealthos_accounts",
        JSON.stringify(accounts)
      );
    }
  }, [accounts]);

  function addAccount(account: Account) {
    setAccounts((prev) => [...prev, account]);
  }

  const summary = useMemo(() => {
    const total = accounts.reduce(
      (sum, account) => sum + account.balance,
      0
    );

    const bank = accounts
      .filter((a) =>
        ["Savings", "Current", "Fixed Deposit"].includes(a.accountType)
      )
      .reduce((sum, a) => sum + a.balance, 0);

    const wallet = accounts
      .filter((a) =>
        ["E-Wallet", "Wallet"].includes(a.accountType)
      )
      .reduce((sum, a) => sum + a.balance, 0);

    const investment = accounts
      .filter((a) =>
        ["Investment", "Crypto"].includes(a.accountType)
      )
      .reduce((sum, a) => sum + a.balance, 0);

    return {
      total,
      bank,
      wallet,
      investment,
    };
  }, [accounts]);

  return (
    <main className="flex bg-black text-white min-h-screen">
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
            onClick={() => setOpenModal(true)}
            className="rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
          >
            + Add Account
          </button>

        </div>

        <div className="grid grid-cols-4 gap-5 mt-10">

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

        <div className="grid grid-cols-2 gap-6 mt-10">

          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              bank={account.bank}
              accountType={account.accountType}
              balance={`RM ${account.balance.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`}
            />
          ))}

        </div>

        <AddAccountModal
          open={openModal}
          onClose={() => setOpenModal(false)}
          onSave={addAccount}
        />

      </div>
    </main>
  );
}