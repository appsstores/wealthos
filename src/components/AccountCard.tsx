"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import AccountMenu from "./AccountMenu";
import { getBankBrand } from "../lib/banks";
import { useAppPreferences } from "../context/AppPreferencesContext";

type AccountCardProps = {
  id: string;
  bank: string;
  accountType: string;
  balance: string;
  rawBalance?: number;
  creditLimit?: number;
  statementDay?: number;
  dueDay?: number;
  onEdit: (id: string) => void;
  onDelete: () => void;
  onPayCard?: () => void;
};

export default function AccountCard({
  id,
  bank,
  accountType,
  balance,
  rawBalance = 0,
  creditLimit,
  statementDay,
  dueDay,
  onEdit,
  onDelete,
  onPayCard,
}: AccountCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { formatAmount } = useAppPreferences();
  const brand = getBankBrand(bank);
  const isCard = accountType === "Credit Card";
  const utilization =
    isCard && creditLimit && creditLimit > 0
      ? Math.min(100, Math.round((Math.max(0, rawBalance) / creditLimit) * 100))
      : 0;
  const availableCredit =
    isCard && creditLimit ? Math.max(0, creditLimit - Math.max(0, rawBalance)) : 0;

  const utilColor =
    utilization >= 70
      ? "bg-rose-500"
      : utilization >= 30
        ? "bg-amber-400"
        : "bg-emerald-400";

  return (
    <div
      className={`relative cursor-default select-none rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5 transition sm:p-6 ${brand.hover}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold tracking-tight ${brand.badge}`}
            >
              {brand.short}
            </span>
            <div>
              <h2 className="min-w-0 break-words text-lg font-bold text-white sm:text-xl">
                {bank}
              </h2>
              <p className="inline-flex items-center gap-1 text-xs text-neutral-400">
                {isCard && <CreditCard className="h-3.5 w-3.5 text-amber-400" />}
                {accountType}
                {isCard && dueDay ? ` · Due day ${dueDay}` : ""}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-800 hover:text-white"
        >
          ⋮
        </button>
      </div>

      <div className="mt-6">
        {isCard && (
          <p className="text-[11px] uppercase tracking-wider text-neutral-500">
            Statement Owed
          </p>
        )}
        <p
          className={`break-words text-2xl font-extrabold tabular-nums sm:text-3xl ${
            isCard ? "text-rose-400" : "text-emerald-400"
          }`}
        >
          {balance}
        </p>
      </div>

      {isCard && creditLimit && creditLimit > 0 && (
        <div className="mt-4 space-y-2 border-t border-neutral-800/80 pt-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-400">
              Utilization ({utilization}%)
            </span>
            <span className="font-semibold tabular-nums text-neutral-300">
              Avail: {formatAmount(availableCredit)}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-neutral-900">
            <div
              className={`h-full rounded-full transition-all duration-500 ${utilColor}`}
              style={{ width: `${utilization}%` }}
            />
          </div>
          <p className="text-[11px] text-neutral-500">
            Limit {formatAmount(creditLimit)}
            {statementDay ? ` · Statement day ${statementDay}` : ""}
          </p>
        </div>
      )}

      {isCard && onPayCard && rawBalance > 0 && (
        <button
          type="button"
          onClick={onPayCard}
          className="mt-4 w-full rounded-xl bg-emerald-600/20 border border-emerald-500/40 px-4 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-600/30"
        >
          Pay Card Balance
        </button>
      )}

      {menuOpen && (
        <AccountMenu
          onClose={() => setMenuOpen(false)}
          onEdit={() => {
            setMenuOpen(false);
            onEdit(id);
          }}
          onDelete={() => {
            setMenuOpen(false);
            onDelete();
          }}
        />
      )}
    </div>
  );
}
