"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Account } from "../types/account";

const banks = [
  "Maybank",
  "CIMB",
  "Public Bank",
  "RHB",
  "Hong Leong Bank",
  "AmBank",
  "Bank Islam",
  "Bank Muamalat",
  "OCBC",
  "UOB",
  "Alliance Bank",
  "Affin Bank",
  "BSN",
  "GXBank",
  "Wise",
  "Touch 'n Go eWallet",
  "Boost",
  "GrabPay",
  "BigPay",
  "Cash",
  "Other",
];

const accountTypes = [
  "Savings",
  "Current",
  "Fixed Deposit",
  "E-Wallet",
  "Wallet",
  "Credit Card",
  "Investment",
  "Crypto",
  "Other",
];

interface AddAccountModalProps {
  open: boolean;
  editingAccount?: Account | null;
  onClose: () => void;
  onSave: (account: Account) => void;
}

export default function AddAccountModal({
  open,
  editingAccount,
  onClose,
  onSave,
}: AddAccountModalProps) {
  const {
    register,
    handleSubmit,
    reset,
  } = useForm<Account>();

  useEffect(() => {
    if (editingAccount) {
      reset(editingAccount);
    } else {
      reset({
        bank: "Maybank",
        accountType: "Savings",
        balance: 0,
      } as Account);
    }
  }, [editingAccount, reset]);

  if (!open) return null;

  function submit(data: Account) {
    onSave({
      id: editingAccount?.id ?? crypto.randomUUID(),
      bank: data.bank,
      accountType: data.accountType,
      balance: Number(data.balance),
    });

    reset();

    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4">

      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-neutral-700 bg-neutral-900 p-5 sm:w-[540px] sm:rounded-2xl sm:p-8">

        <h2 className="text-3xl font-bold sm:text-4xl">
          {editingAccount ? "Edit Account" : "Add Account"}
        </h2>

        <p className="mt-2 text-neutral-400">
          {editingAccount
            ? "Update your account."
            : "Add a new bank account or wallet."}
        </p>

        <form
          onSubmit={handleSubmit(submit)}
          className="mt-8 space-y-5"
        >

          <div>
            <label className="mb-2 block">
              Bank
            </label>

            <select
              {...register("bank")}
              className="w-full rounded-xl bg-neutral-800 p-4"
            >
              {banks.map((bank) => (
                <option key={bank} value={bank}>
                  {bank}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block">
              Account Type
            </label>

            <select
              {...register("accountType")}
              className="w-full rounded-xl bg-neutral-800 p-4"
            >
              {accountTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block">
              Balance
            </label>

            <input
              type="number"
              step="0.01"
              {...register("balance")}
              className="w-full rounded-xl bg-neutral-800 p-4"
            />
          </div>

          <div className="flex justify-end gap-4 pt-4">

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-neutral-700 px-6 py-3"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-green-600 px-6 py-3 hover:bg-green-500"
            >
              {editingAccount ? "Save Changes" : "Save Account"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}