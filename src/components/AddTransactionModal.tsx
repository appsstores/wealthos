"use client";

import { useEffect, useMemo, useState } from "react";
import { Account } from "../types/account";
import { Transaction, TransactionType } from "../types/transaction";
import { incomeCategories, expenseCategories } from "../data/categories";
import { loadCustomCategories } from "../lib/storage";
import { LHDN_RELIEF_RULES, type TaxReliefCategory } from "../types/malaysia";
import Modal from "./Modal";

interface AddTransactionModalProps {
  open: boolean;
  transaction: Transaction | null;
  accounts: Account[];
  /** Called with the new/updated transaction; the parent adjusts balances. */
  onSave: (next: Transaction, previous: Transaction | null) => void;
  onClose: () => void;
}

export default function AddTransactionModal({
  open,
  transaction,
  accounts,
  onSave,
  onClose,
}: AddTransactionModalProps) {
  const [type, setType] = useState<TransactionType>("Expense");
  const [accountId, setAccountId] = useState("");
  const [toAccountId, setToAccountId] = useState("");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [taxReliefTag, setTaxReliefTag] = useState<TaxReliefCategory | "">("");

  const categories = useMemo(() => {
    const custom = loadCustomCategories();
    if (type === "Income") return [...incomeCategories, ...custom.income];
    if (type === "Expense") return [...expenseCategories, ...custom.expense];
    return [];
  }, [type]);

  /* eslint-disable react-hooks/set-state-in-effect -- form state is
     initialised from the transaction being edited (or defaults) when
     the modal opens, which is the intended use of these effects. */
  useEffect(() => {
    if (!open) return;

    if (transaction) {
      setType(transaction.type);
      setAccountId(transaction.accountId);
      setToAccountId(transaction.toAccountId ?? "");
      setCategory(transaction.category);
      setAmount(transaction.amount.toString());
      setDate(transaction.date);
      setNote(transaction.note);
      setTaxReliefTag(transaction.taxReliefTag ?? "");
      return;
    }

    setType("Expense");
    setAccountId(accounts.length > 0 ? accounts[0].id : "");
    setToAccountId(accounts.length > 1 ? accounts[1].id : "");
    setCategory(expenseCategories[0]);
    setAmount("");
    setDate(new Date().toISOString().split("T")[0]);
    setNote("");
    setTaxReliefTag("");
  }, [open, transaction, accounts]);

  useEffect(() => {
    if (!open || transaction) return;
    if (type === "Expense") setCategory(expenseCategories[0]);
    else if (type === "Income") setCategory(incomeCategories[0]);
    else setCategory("Transfer");
  }, [type, open, transaction]);
  /* eslint-enable react-hooks/set-state-in-effect */

  function handleSave() {
    if (!accountId) return;
    if (!category.trim()) return;
    const value = Number(amount);
    if (isNaN(value) || value <= 0) return;
    if (type === "Transfer" && (!toAccountId || toAccountId === accountId)) return;

    const next: Transaction = {
      id: transaction?.id ?? crypto.randomUUID(),
      type,
      accountId,
      toAccountId: type === "Transfer" ? toAccountId : undefined,
      category: category.trim(),
      amount: value,
      note: note.trim(),
      date,
      taxReliefTag:
        type === "Expense" && taxReliefTag ? taxReliefTag : undefined,
    };

    onSave(next, transaction);
    onClose();
  }

  const inputClass = "w-full rounded-xl bg-neutral-800 p-4";
  const labelClass = "mb-2 block text-sm font-medium text-neutral-300";

  return (
    <Modal
      open={open}
      title={transaction ? "Edit Transaction" : "Add Transaction"}
      subtitle="Record an income, expense or transfer. Account balances update automatically."
      onClose={onClose}
    >
      <div className="space-y-5">
        <div>
          <label className={labelClass}>Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as TransactionType)}
            className={inputClass}
          >
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
            <option value="Transfer">Transfer</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>
            {type === "Transfer" ? "From Account" : "Account"}
          </label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className={inputClass}
          >
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.bank} • {account.accountType}
              </option>
            ))}
          </select>
        </div>

        {type === "Transfer" ? (
          <div>
            <label className={labelClass}>To Account</label>
            <select
              value={toAccountId}
              onChange={(e) => setToAccountId(e.target.value)}
              className={inputClass}
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.bank} • {account.accountType}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div>
          <label className={labelClass}>Category</label>
          {type === "Transfer" ? (
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
              placeholder="Transfer"
            />
          ) : (
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className={labelClass}>Amount (RM)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={inputClass}
            placeholder="0.00"
          />
        </div>

        <div>
          <label className={labelClass}>Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Note</label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={inputClass}
            placeholder="Optional notes..."
          />
        </div>

        {type === "Expense" && (
          <div>
            <label className={labelClass}>LHDN Tax Relief Tag (Optional)</label>
            <select
              value={taxReliefTag}
              onChange={(e) =>
                setTaxReliefTag(e.target.value as TaxReliefCategory | "")
              }
              className={inputClass}
            >
              <option value="">None</option>
              {LHDN_RELIEF_RULES.map((r) => (
                <option key={r.category} value={r.category}>
                  {r.category} (Cap RM {r.capRM.toLocaleString()})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-end gap-4">
        <button
          onClick={onClose}
          className="min-h-[48px] rounded-xl bg-neutral-700 px-6 py-3 hover:bg-neutral-600"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="min-h-[48px] rounded-xl bg-green-600 px-6 py-3 font-semibold hover:bg-green-500"
        >
          {transaction ? "Update Transaction" : "Save Transaction"}
        </button>
      </div>
    </Modal>
  );
}
