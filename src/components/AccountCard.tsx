"use client";

import { useState } from "react";
import AccountMenu from "./AccountMenu";

type AccountCardProps = {
  id: string;
  bank: string;
  accountType: string;
  balance: string;
  onEdit: (id: string) => void;
  onDelete: () => void;
};

function getIcon(bank: string) {
  switch (bank) {
    case "Maybank":
    case "CIMB":
    case "Public Bank":
    case "RHB":
    case "Hong Leong Bank":
    case "AmBank":
    case "Bank Islam":
    case "Bank Muamalat":
    case "OCBC":
    case "UOB":
    case "Alliance Bank":
    case "Affin Bank":
    case "BSN":
      return "🏦";

    case "Touch 'n Go eWallet":
    case "Boost":
    case "GrabPay":
      return "📱";

    case "BigPay":
      return "💳";

    case "Cash":
      return "💵";

    case "Wise":
      return "💸";

    default:
      return "🏛️";
  }
}

export default function AccountCard({
  id,
  bank,
  accountType,
  balance,
  onEdit,
  onDelete,
}: AccountCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative rounded-2xl border border-neutral-800 bg-neutral-900 p-6 transition hover:border-green-500">

      <div className="flex justify-between items-start">

        <div>

          <div className="flex items-center gap-3">

            <span className="text-3xl">
              {getIcon(bank)}
            </span>

            <h2 className="min-w-0 break-words text-2xl font-bold">
              {bank}
            </h2>

          </div>

          <p className="mt-3 text-neutral-400">
            {accountType}
          </p>

        </div>

        <button
          onClick={() => setMenuOpen(true)}
          className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-800 hover:text-white"
        >
          ⋮
        </button>

      </div>

      <p className="mt-10 break-words text-3xl font-bold text-green-400 sm:text-5xl">
        {balance}
      </p>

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