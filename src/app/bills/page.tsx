"use client";

import { useMemo, useState } from "react";
import AppShell from "../../components/AppShell";
import Modal from "../../components/Modal";
import ConfirmDeleteModal from "../../components/ConfirmDeleteModal";
import { useFinance } from "../../hooks/useFinance";
import {
  billStatus,
  daysUntilDue,
  formatRM,
  currentMonthKey,
} from "../../lib/finance";
import { expenseCategories } from "../../data/categories";
import { Bill } from "../../types/bill";

function BillForm({
  bill,
  accounts,
  onSave,
  onClose,
}: {
  bill: Bill | null;
  accounts: { id: string; bank: string; accountType: string }[];
  onSave: (bill: Bill) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(bill?.name ?? "");
  const [category, setCategory] = useState(bill?.category ?? "Bills");
  const [amount, setAmount] = useState(bill?.amount.toString() ?? "");
  const [dueDay, setDueDay] = useState(bill?.dueDay.toString() ?? "15");
  const [accountId, setAccountId] = useState(
    bill?.accountId ?? accounts[0]?.id ?? ""
  );
  const inputClass = "w-full rounded-xl bg-neutral-800 p-4";
  const labelClass = "mb-2 block text-sm font-medium text-neutral-300";

  function save() {
    const value = Number(amount);
    const day = Number(dueDay);
    if (!name.trim() || isNaN(value) || value <= 0) return;
    if (isNaN(day) || day < 1 || day > 31) return;
    if (!accountId) return;
    onSave({
      id: bill?.id ?? crypto.randomUUID(),
      name: name.trim(),
      category,
      amount: value,
      dueDay: day,
      accountId,
      paidMonth: bill?.paidMonth ?? null,
      isRecurring: true,
    });
    onClose();
  }

  return (
    <div className="space-y-5">
      <div>
        <label className={labelClass}>Bill name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
          placeholder="e.g. TNB Electricity"
        />
      </div>
      <div>
        <label className={labelClass}>Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={inputClass}
        >
          {expenseCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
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
        <label className={labelClass}>Due day of month (1–31)</label>
        <input
          type="number"
          min="1"
          max="31"
          value={dueDay}
          onChange={(e) => setDueDay(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>Pay from account</label>
        <select
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          className={inputClass}
        >
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.bank} • {a.accountType}
            </option>
          ))}
        </select>
      </div>
      <div className="flex justify-end gap-4 pt-2">
        <button
          onClick={onClose}
          className="min-h-[48px] rounded-xl bg-neutral-700 px-6 py-3 hover:bg-neutral-600"
        >
          Cancel
        </button>
        <button
          onClick={save}
          className="min-h-[48px] rounded-xl bg-green-600 px-6 py-3 font-semibold hover:bg-green-500"
        >
          {bill ? "Save Changes" : "Add Bill"}
        </button>
      </div>
    </div>
  );
}

export default function BillsPage() {
  const { accounts, bills, setBills, markBillPaid } = useFinance();
  const [openModal, setOpenModal] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [deletingBill, setDeletingBill] = useState<Bill | null>(null);
  const month = currentMonthKey();

  const sorted = useMemo(() => {
    const today = new Date();
    return [...bills].sort(
      (a, b) => daysUntilDue(a, today) - daysUntilDue(b, today)
    );
  }, [bills]);

  const summary = useMemo(() => {
    const unpaid = bills.filter((b) => b.paidMonth !== month);
    const paid = bills.filter((b) => b.paidMonth === month);
    return {
      dueTotal: unpaid.reduce((s, b) => s + b.amount, 0),
      paidTotal: paid.reduce((s, b) => s + b.amount, 0),
      overdue: unpaid.filter((b) => daysUntilDue(b) < 0).length,
    };
  }, [bills, month]);

  function saveBill(bill: Bill) {
    setBills((prev) => {
      const exists = prev.some((b) => b.id === bill.id);
      return exists
        ? prev.map((b) => (b.id === bill.id ? bill : b))
        : [...prev, bill];
    });
  }

  const statusLabel: Record<string, { text: string; cls: string }> = {
    paid: { text: "Paid", cls: "bg-green-500/20 text-green-400" },
    overdue: { text: "Overdue", cls: "bg-red-500/20 text-red-400" },
    "due-soon": { text: "Due soon", cls: "bg-amber-500/20 text-amber-400" },
    upcoming: { text: "Upcoming", cls: "bg-neutral-700 text-neutral-300" },
  };

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Bills</h1>
            <p className="mt-3 text-neutral-400">
              Recurring bills, due dates and mark-paid. Paying a bill records
              the expense and deducts it from the linked account.
            </p>
          </div>
          <button
            onClick={() => {
              setEditingBill(null);
              setOpenModal(true);
            }}
            className="min-h-[48px] shrink-0 rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
          >
            + Add Bill
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:mt-10 lg:gap-5">
          <div className="min-w-0 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
            <p className="truncate text-sm uppercase tracking-wide text-neutral-400">
              Due this month
            </p>
            <h2 className="mt-3 break-words text-2xl font-bold text-amber-400 sm:text-3xl">
              {formatRM(summary.dueTotal)}
            </h2>
          </div>
          <div className="min-w-0 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
            <p className="truncate text-sm uppercase tracking-wide text-neutral-400">
              Paid this month
            </p>
            <h2 className="mt-3 break-words text-2xl font-bold text-green-400 sm:text-3xl">
              {formatRM(summary.paidTotal)}
            </h2>
          </div>
          <div className="min-w-0 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
            <p className="truncate text-sm uppercase tracking-wide text-neutral-400">
              Overdue
            </p>
            <h2 className="mt-3 break-words text-2xl font-bold text-red-400 sm:text-3xl">
              {summary.overdue}
            </h2>
          </div>
        </div>

        <div className="mt-6 space-y-4 lg:mt-10">
          {sorted.length === 0 && (
            <p className="rounded-2xl border border-dashed border-neutral-700 p-8 text-center text-neutral-400">
              No bills yet. Add your first bill to track it here.
            </p>
          )}

          {sorted.map((bill) => {
            const today = new Date();
            const status = billStatus(bill, today);
            const days = daysUntilDue(bill, today);
            const label = statusLabel[status];
            const account = accounts.find((a) => a.id === bill.accountId);
            return (
              <div
                key={bill.id}
                className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words text-xl font-bold">
                      {bill.name}
                    </h3>
                    <p className="mt-1 text-sm text-neutral-400">
                      {bill.category} · Due day {bill.dueDay} ·{" "}
                      {account ? `${account.bank}` : "No account"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xl font-bold">{formatRM(bill.amount)}</p>
                    <span
                      className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${label.cls}`}
                    >
                      {label.text}
                      {status !== "paid" &&
                        (days < 0
                          ? ` · ${Math.abs(days)}d overdue`
                          : days === 0
                            ? " · today"
                            : ` · in ${days}d`)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  {status !== "paid" ? (
                    <button
                      onClick={() => markBillPaid(bill)}
                      className="min-h-[44px] rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold hover:bg-green-500"
                    >
                      ✓ Mark paid
                    </button>
                  ) : (
                    <span className="flex min-h-[44px] items-center rounded-xl bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-400">
                      ✓ Paid for {month}
                    </span>
                  )}
                  <button
                    onClick={() => {
                      setEditingBill(bill);
                      setOpenModal(true);
                    }}
                    className="min-h-[44px] rounded-xl bg-neutral-800 px-4 py-2 text-sm font-semibold hover:bg-neutral-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeletingBill(bill)}
                    className="min-h-[44px] rounded-xl bg-red-600/20 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-600/30"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal
        open={openModal}
        title={editingBill ? "Edit Bill" : "Add Bill"}
        subtitle="Bills repeat every month on the same day."
        onClose={() => {
          setOpenModal(false);
          setEditingBill(null);
        }}
      >
        <BillForm
          bill={editingBill}
          accounts={accounts}
          onSave={saveBill}
          onClose={() => {
            setOpenModal(false);
            setEditingBill(null);
          }}
        />
      </Modal>

      <ConfirmDeleteModal
        open={!!deletingBill}
        accountName={deletingBill?.name ?? ""}
        onCancel={() => setDeletingBill(null)}
        onConfirm={() => {
          if (!deletingBill) return;
          setBills((prev) => prev.filter((b) => b.id !== deletingBill.id));
          setDeletingBill(null);
        }}
      />
    </AppShell>
  );
}
