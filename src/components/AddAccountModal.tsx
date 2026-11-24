"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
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
  const { register, handleSubmit, reset, control } = useForm<Account>();
  const selectedType = useWatch({ control, name: "accountType" });
  const isCreditCard = selectedType === "Credit Card";

  useEffect(() => {
    if (editingAccount) {
      reset(editingAccount);
    } else {
      reset({
        bank: "Maybank",
        accountType: "Savings",
        balance: 0,
        creditLimit: 5000,
        statementDay: 25,
        dueDay: 15,
      } as Account);
    }
  }, [editingAccount, reset]);

  if (!open) return null;

  function submit(data: Account) {
    const isCard = data.accountType === "Credit Card";
    onSave({
      id: editingAccount?.id ?? crypto.randomUUID(),
      bank: data.bank,
      accountType: data.accountType,
      balance: Number(data.balance) || 0,
      creditLimit: isCard ? Number(data.creditLimit) || 0 : undefined,
      statementDay: isCard ? Number(data.statementDay) || undefined : undefined,
      dueDay: isCard ? Number(data.dueDay) || undefined : undefined,
    });
    reset();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-neutral-800 bg-neutral-950 p-5 sm:w-[520px] sm:rounded-3xl sm:p-7">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          {editingAccount ? "Edit Account" : "Add Account"}
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          {isCreditCard
            ? "Track credit card statement balance, credit limit & utilization."
            : "Add a bank account, e-wallet, or cash wallet."}
        </p>

        <form onSubmit={handleSubmit(submit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-300">
              Bank / Provider
            </label>
            <select
              {...register("bank")}
              className="w-full rounded-xl border border-neutral-800 bg-neutral-900 p-3.5 text-white"
            >
              {banks.map((bank) => (
                <option key={bank} value={bank}>
                  {bank}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-300">
              Account Type
            </label>
            <select
              {...register("accountType")}
              className="w-full rounded-xl border border-neutral-800 bg-neutral-900 p-3.5 text-white"
            >
              {accountTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-300">
              {isCreditCard ? "Current Owed Balance" : "Balance"}
            </label>
            <input
              type="number"
              step="0.01"
              {...register("balance")}
              className="w-full rounded-xl border border-neutral-800 bg-neutral-900 p-3.5 text-white"
            />
          </div>

          {isCreditCard && (
            <>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-300">
                  Credit Limit
                </label>
                <input
                  type="number"
                  step="100"
                  min="0"
                  {...register("creditLimit")}
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 p-3.5 text-white"
                  placeholder="e.g. 10000"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                    Statement Day (1–31)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    {...register("statementDay")}
                    className="w-full rounded-xl border border-neutral-800 bg-neutral-900 p-3 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                    Payment Due Day (1–31)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    {...register("dueDay")}
                    className="w-full rounded-xl border border-neutral-800 bg-neutral-900 p-3 text-white"
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] rounded-xl bg-neutral-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[46px] rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              {editingAccount ? "Save Changes" : "Save Account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
