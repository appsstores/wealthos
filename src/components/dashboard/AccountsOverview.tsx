"use client";

import Link from "next/link";
import { getBankBrand } from "../../lib/banks";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import type { useFinance } from "../../hooks/useFinance";

function getBadge(type: string) {
  switch (type) {
    case "Savings":
    case "Current":
      return "bg-sky-500/15 text-sky-400";
    case "E-Wallet":
    case "Wallet":
      return "bg-emerald-500/15 text-emerald-400";
    case "Investment":
    case "Crypto":
      return "bg-purple-500/15 text-purple-400";
    default:
      return "bg-neutral-800 text-neutral-300";
  }
}

export default function AccountsOverview({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const { formatAmount } = useAppPreferences();

  return (
    <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold sm:text-xl">Accounts</h2>
          <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
            Current balances across wallets &amp; banks.
          </p>
        </div>
        <Link
          href="/money"
          className="shrink-0 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-neutral-300 hover:border-neutral-700 hover:text-white"
        >
          Manage
        </Link>
      </div>

      <div className="mt-5 space-y-3">
        {finance.accounts.length === 0 && (
          <div className="rounded-xl border border-dashed border-neutral-800 py-7 text-center">
            <p className="text-sm text-neutral-500">No accounts yet.</p>
            <Link
              href="/money"
              className="mt-3 inline-flex items-center rounded-xl bg-neutral-800 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-700"
            >
              + Add Account
            </Link>
          </div>
        )}

        {finance.accounts.map((account) => {
          const brand = getBankBrand(account.bank);
          return (
            <div
              key={account.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-neutral-900 bg-neutral-900/40 px-3.5 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold tracking-tight ${brand.badge}`}
                >
                  {brand.short}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-white">
                    {account.bank}
                  </h3>
                  <span
                    className={`mt-0.5 inline-block rounded-md px-2 py-0.5 text-[11px] font-medium ${getBadge(account.accountType)}`}
                  >
                    {account.accountType}
                  </span>
                </div>
              </div>
              <p className="shrink-0 text-sm font-bold tabular-nums text-emerald-400 sm:text-base">
                {formatAmount(account.balance)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
