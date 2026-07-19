"use client";

import { useState } from "react";
import TransactionMenu from "./TransactionMenu";
import { TransactionType } from "../types/transaction";

interface TransactionCardProps {
  id: string;
  category: string;
  note: string;
  amount: number;
  type: TransactionType;
  date: string;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TransactionCard({
  id,
  category,
  note,
  amount,
  type,
  date,
  onEdit,
  onDelete,
}: TransactionCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const amountColor =
    type === "Income"
      ? "text-green-400"
      : type === "Expense"
      ? "text-red-400"
      : "text-sky-400";

  const amountPrefix =
    type === "Income"
      ? "+"
      : type === "Expense"
      ? "-"
      : "";

  const badgeColor =
    type === "Income"
      ? "bg-green-500/20 text-green-400"
      : type === "Expense"
      ? "bg-red-500/20 text-red-400"
      : "bg-sky-500/20 text-sky-400";

  return (
    <div className="relative rounded-2xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-green-500">

      <div className="flex items-start justify-between">

        <div>

          <h3 className="text-xl font-semibold">
            {category}
          </h3>

          <p className="mt-1 text-sm text-neutral-400">
            {note}
          </p>

          <p className="mt-2 text-xs text-neutral-500">
            {date}
          </p>

        </div>

        <button
          onClick={() => setMenuOpen(true)}
          className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-800 hover:text-white"
        >
          ⋮
        </button>

      </div>

      <div className="mt-6 flex items-center justify-between">

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeColor}`}
        >
          {type}
        </span>

        <p className={`text-2xl font-bold ${amountColor}`}>
          {amountPrefix}RM{" "}
          {amount.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </p>

      </div>

      {menuOpen && (
        <TransactionMenu
          onClose={() => setMenuOpen(false)}
          onEdit={() => {
            setMenuOpen(false);
            onEdit(id);
          }}
          onDelete={() => {
            setMenuOpen(false);
            onDelete(id);
          }}
        />
      )}

    </div>
  );
}