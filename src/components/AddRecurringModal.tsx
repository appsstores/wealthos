"use client";

import { useEffect, useMemo, useState } from "react";
import { Account } from "../types/account";
import { TransactionType } from "../types/transaction";
import {
  RecurringFrequency,
  RecurringTransaction,
} from "../types/recurring";
import { incomeCategories, expenseCategories } from "../data/categories";
import { todayKey } from "../lib/recurring";
import Modal from "./Modal";

interface AddRecurringModalProps {
  open: boolean;
  rule: RecurringTransaction | null;
  accounts: Account[];
  onSave: (next: RecurringTransaction) => void;
  onClose: () => void;
}

export default function AddRecurringModal({
  open,
  rule,
  accounts,
  onSave,
  onClose,
}: AddRecurringModalProps) {
  const [type, setType] = useState<TransactionType>("Expense");
  const [accountId, setAccountId] = useState("");
  const [toAccountId, setToAccountId] = useState("");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [frequency, setFrequency] = useState<RecurringFrequency>("monthly");
  const [startDate, setStartDate] = useState("");

  const categories = useMemo(() => {
    if (type === "Income") return incomeCategories;
    if (type === "Expense") return expenseCategories;
    return [];
  }, [type]);

  /* eslint-disable react-hooks/set-state-in-effect -- form state is
     initialised from the rule being edited (or defaults) when the
     modal opens, which is the intended use of these effects. */
  useEffect(() => {
    if (!open) return;
    if (rule) {
      setType(rule.type);
      setAccountId(rule.accountId);
      setToAccountId(rule.toAccountId ?? "");
      setCategory(rule.category);
      setAmount(rule.amount.toString());
      setNote(rule.note);
      setFrequency(rule.frequency);
      setStartDate(rule.startDate);
      return;
    }
    setType("Expense");
    setAccountId(accounts.length > 0 ? accounts[0].id : "");
    setToAccountId(accounts.length > 1 ? accounts[1].id : "");
    setCategory(expenseCategories[0]);
    setAmount("");
    setNote("");
    setFrequency("monthly");
    setStartDate(todayKey());
  }, [open, rule, accounts]);

  useEffect(() => {
    if (!open || rule) return;
    if (type === "Expense") setCategory(expenseCategories[0]);
    else if (type === "Income") setCategory(incomeCategories[0]);
    else setCategory("Transfer");
  }, [type, open, rule]);
  /* eslint-enable react-hooks/set-state-in-effect */

  function handleSave() {
    if (!accountId || !startDate) return;
    if (!category.trim()) return;
    const value = Number(amount);
    if (isNaN(value) || value <= 0) return;
    if (type === "Transfer" && (!toAccountId || toAccountId === accountId))
      return;

    onSave({
      id: rule?.id ?? crypto.randomUUID(),
      type,
      accountId,
      toAccountId: type === "Transfer" ? toAccountId : undefined,
      category: category.trim(),
      amount: value,
      note: note.trim(),
      frequency,
      startDate,
      // Editing keeps the existing next due date; a new rule starts then.
      nextDueDate: rule?.nextDueDate ?? startDate,
      active: rule?.active ?? true,
    });
    onClose();
  }

  const inputClass = "w-full rounded-xl bg-neutral-800 p-4";
  const labelClass = "mb-2 block text-sm font-medium text-neutral-300";

  return (
    <Modal
      open={open}
      title={rule ? "Edit Recurring" : "Add Recurring"}
      subtitle="It posts itself on the due date and moves your account balance automatically."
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
          <label className={labelClass}>How often</label>
          <select
            value={frequency}
            onChange={(e) =>
              setFrequency(e.target.value as RecurringFrequency)
            }
            className={inputClass}
          >
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>First due date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Note</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={inputClass}
            placeholder="e.g. Netflix, salary..."
          />
        </div>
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
          {rule ? "Update Recurring" : "Save Recurring"}
        </button>
      </div>
    </Modal>
  );
}
