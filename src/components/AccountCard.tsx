"use client";

import { useState } from "react";
import AccountMenu from "./AccountMenu";
import { getBankBrand } from "../lib/banks";

type AccountCardProps = {
  id: string;
  bank: string;
  accountType: string;
  balance: string;
  onEdit: (id: string) => void;
  onDelete: () => void;
};

export default function AccountCard({
  id,
  bank,
  accountType,
  balance,
  onEdit,
  onDelete,
}: AccountCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const brand = getBankBrand(bank);

  return (
    <div
      className={`relative cursor-default rounded-2xl border border-neutral-800 bg-neutral-900 p-6 transition select-none ${brand.hover}`}
    >

      <div className="flex justify-between items-start">

        <div>

          <div className="flex items-center gap-3">

            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold tracking-tight ${brand.badge}`}
            >
              {brand.short}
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