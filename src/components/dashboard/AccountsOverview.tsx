"use client";

import { useEffect, useState } from "react";
import { loadAccounts } from "../../lib/storage";
import { Account } from "../../types/account";

export default function AccountsOverview() {
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    setAccounts(loadAccounts());
  }, []);

  function getIcon(type: string) {
    switch (type) {
      case "Savings":
        return "🏦";

      case "Current":
        return "💳";

      case "E-Wallet":
        return "📱";

      case "Wallet":
        return "👛";

      case "Investment":
        return "📈";

      case "Crypto":
        return "₿";

      default:
        return "💰";
    }
  }

  function getBadge(type: string) {
    switch (type) {
      case "Savings":
      case "Current":
        return "bg-blue-500/20 text-blue-400";

      case "E-Wallet":
      case "Wallet":
        return "bg-green-500/20 text-green-400";

      case "Investment":
      case "Crypto":
        return "bg-purple-500/20 text-purple-400";

      default:
        return "bg-neutral-700 text-neutral-300";
    }
  }

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 transition hover:border-green-500">

      <h2 className="text-2xl font-bold">
        Accounts Overview
      </h2>

      <p className="mt-2 text-neutral-400">
        Current balances across all accounts.
      </p>

      <div className="mt-6 space-y-4">

        {accounts.map((account) => (
          <div
            key={account.id}
            className="flex items-center justify-between rounded-xl bg-neutral-800/40 p-4"
          >
            <div className="flex items-center gap-4">

              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-800 text-2xl">
                {getIcon(account.accountType)}
              </div>

              <div>

                <h3 className="font-semibold">
                  {account.bank}
                </h3>

                <span
                  className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getBadge(account.accountType)}`}
                >
                  {account.accountType}
                </span>

              </div>

            </div>

            <div className="text-right">

              <p className="text-xl font-bold text-green-400">
                RM{" "}
                {account.balance.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}