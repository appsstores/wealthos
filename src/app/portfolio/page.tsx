"use client";

import { useMemo, useState } from "react";
import AppShell from "../../components/AppShell";
import DebtPayoffPlanner from "../../components/DebtPayoffPlanner";
import Modal from "../../components/Modal";
import ConfirmDeleteModal from "../../components/ConfirmDeleteModal";
import { useFinance } from "../../hooks/useFinance";
import { formatRM } from "../../lib/finance";
import { Investment, InvestmentType } from "../../types/investment";
import { Loan, LoanType } from "../../types/loan";

const INVESTMENT_TYPES: InvestmentType[] = [
  "Stocks",
  "Crypto",
  "Gold",
  "Property",
  "Fund",
  "Other",
];

const LOAN_TYPES: LoanType[] = [
  "Home Loan",
  "Car Loan",
  "Study Loan",
  "Personal Loan",
  "Other",
];

const inputClass = "w-full rounded-xl bg-neutral-800 p-4";
const labelClass = "mb-2 block text-sm font-medium text-neutral-300";

function InvestmentForm({
  investment,
  onSave,
  onClose,
}: {
  investment: Investment | null;
  onSave: (item: Investment) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(investment?.name ?? "");
  const [type, setType] = useState<InvestmentType>(
    investment?.type ?? "Stocks"
  );
  const [invested, setInvested] = useState(
    investment?.invested.toString() ?? ""
  );
  const [currentValue, setCurrentValue] = useState(
    investment?.currentValue.toString() ?? ""
  );

  function save() {
    const inv = Number(invested);
    const cur = Number(currentValue);
    if (!name.trim() || isNaN(inv) || inv < 0 || isNaN(cur) || cur < 0) return;
    onSave({
      id: investment?.id ?? crypto.randomUUID(),
      name: name.trim(),
      type,
      invested: inv,
      currentValue: cur,
    });
    onClose();
  }

  return (
    <div className="space-y-5">
      <div>
        <label className={labelClass}>Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
          placeholder="e.g. Maybank Shares"
        />
      </div>
      <div>
        <label className={labelClass}>Type</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as InvestmentType)}
          className={inputClass}
        >
          {INVESTMENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>Amount invested (RM)</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={invested}
          onChange={(e) => setInvested(e.target.value)}
          className={inputClass}
          placeholder="0.00"
        />
      </div>
      <div>
        <label className={labelClass}>Current value (RM)</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={currentValue}
          onChange={(e) => setCurrentValue(e.target.value)}
          className={inputClass}
          placeholder="0.00"
        />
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
          {investment ? "Save Changes" : "Add Investment"}
        </button>
      </div>
    </div>
  );
}

function LoanForm({
  loan,
  onSave,
  onClose,
}: {
  loan: Loan | null;
  onSave: (item: Loan) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(loan?.name ?? "");
  const [type, setType] = useState<LoanType>(loan?.type ?? "Car Loan");
  const [balance, setBalance] = useState(loan?.balance.toString() ?? "");
  const [monthlyPayment, setMonthlyPayment] = useState(
    loan?.monthlyPayment.toString() ?? ""
  );
  const [interestRate, setInterestRate] = useState(
    loan?.interestRate.toString() ?? ""
  );

  function save() {
    const bal = Number(balance);
    const monthly = Number(monthlyPayment);
    const rate = Number(interestRate);
    if (!name.trim() || isNaN(bal) || bal < 0 || isNaN(monthly) || monthly <= 0)
      return;
    onSave({
      id: loan?.id ?? crypto.randomUUID(),
      name: name.trim(),
      type,
      balance: bal,
      monthlyPayment: monthly,
      interestRate: isNaN(rate) ? 0 : rate,
    });
    onClose();
  }

  return (
    <div className="space-y-5">
      <div>
        <label className={labelClass}>Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
          placeholder="e.g. Car Loan — Myvi"
        />
      </div>
      <div>
        <label className={labelClass}>Type</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as LoanType)}
          className={inputClass}
        >
          {LOAN_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>Remaining balance (RM)</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={balance}
          onChange={(e) => setBalance(e.target.value)}
          className={inputClass}
          placeholder="0.00"
        />
      </div>
      <div>
        <label className={labelClass}>Monthly payment (RM)</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={monthlyPayment}
          onChange={(e) => setMonthlyPayment(e.target.value)}
          className={inputClass}
          placeholder="0.00"
        />
      </div>
      <div>
        <label className={labelClass}>Interest rate (% per year)</label>
        <input
          type="number"
          step="0.1"
          min="0"
          value={interestRate}
          onChange={(e) => setInterestRate(e.target.value)}
          className={inputClass}
          placeholder="e.g. 4.2"
        />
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
          {loan ? "Save Changes" : "Add Loan"}
        </button>
      </div>
    </div>
  );
}

export default function PortfolioPage() {
  const {
    accounts,
    investments,
    setInvestments,
    loans,
    setLoans,
    recordLoanPayment,
  } = useFinance();

  const [invModal, setInvModal] = useState(false);
  const [editingInv, setEditingInv] = useState<Investment | null>(null);
  const [deletingInv, setDeletingInv] = useState<Investment | null>(null);
  const [loanModal, setLoanModal] = useState(false);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [deletingLoan, setDeletingLoan] = useState<Loan | null>(null);
  const [payFrom, setPayFrom] = useState<Record<string, string>>({});

  const invSummary = useMemo(() => {
    const invested = investments.reduce((s, i) => s + i.invested, 0);
    const current = investments.reduce((s, i) => s + i.currentValue, 0);
    return { invested, current, gain: current - invested };
  }, [investments]);

  const loanSummary = useMemo(
    () => ({
      owed: loans.reduce((s, l) => s + l.balance, 0),
      monthly: loans.reduce((s, l) => s + l.monthlyPayment, 0),
    }),
    [loans]
  );

  function saveInvestment(item: Investment) {
    setInvestments((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      return exists
        ? prev.map((i) => (i.id === item.id ? item : i))
        : [...prev, item];
    });
  }

  function saveLoan(item: Loan) {
    setLoans((prev) => {
      const exists = prev.some((l) => l.id === item.id);
      return exists
        ? prev.map((l) => (l.id === item.id ? item : l))
        : [...prev, item];
    });
  }

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
        <h1 className="text-3xl font-bold sm:text-5xl">📈 Portfolio</h1>
        <p className="mt-3 text-neutral-400">
          Investments and loans in one place. Values update your net worth on
          the dashboard.
        </p>

        {/* Investments */}
        <section className="mt-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="text-2xl font-bold sm:text-3xl">Investments</h2>
            <button
              onClick={() => {
                setEditingInv(null);
                setInvModal(true);
              }}
              className="min-h-[48px] shrink-0 rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
            >
              + Add Investment
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
              <p className="text-sm uppercase tracking-wide text-neutral-400">
                Invested
              </p>
              <h3 className="mt-2 break-words text-2xl font-bold">
                {formatRM(invSummary.invested)}
              </h3>
            </div>
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
              <p className="text-sm uppercase tracking-wide text-neutral-400">
                Current value
              </p>
              <h3 className="mt-2 break-words text-2xl font-bold">
                {formatRM(invSummary.current)}
              </h3>
            </div>
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
              <p className="text-sm uppercase tracking-wide text-neutral-400">
                Gain / Loss
              </p>
              <h3
                className={`mt-2 break-words text-2xl font-bold ${
                  invSummary.gain >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {invSummary.gain >= 0 ? "+" : ""}
                {formatRM(invSummary.gain)}
              </h3>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {investments.length === 0 && (
              <p className="rounded-2xl border border-dashed border-neutral-700 p-8 text-center text-neutral-400">
                No investments yet.
              </p>
            )}
            {investments.map((inv) => {
              const gain = inv.currentValue - inv.invested;
              const pct =
                inv.invested > 0 ? (gain / inv.invested) * 100 : 0;
              return (
                <div
                  key={inv.id}
                  className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words text-xl font-bold">
                        {inv.name}
                      </h3>
                      <p className="mt-1 text-sm text-neutral-400">
                        {inv.type} · Invested {formatRM(inv.invested)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xl font-bold">
                        {formatRM(inv.currentValue)}
                      </p>
                      <p
                        className={`text-sm font-semibold ${
                          gain >= 0 ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {gain >= 0 ? "+" : ""}
                        {formatRM(gain)} ({pct.toFixed(1)}%)
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() => {
                        setEditingInv(inv);
                        setInvModal(true);
                      }}
                      className="min-h-[44px] rounded-xl bg-neutral-800 px-4 py-2 text-sm font-semibold hover:bg-neutral-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeletingInv(inv)}
                      className="min-h-[44px] rounded-xl bg-red-600/20 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-600/30"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Loans */}
        <section className="mt-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="text-2xl font-bold sm:text-3xl">Loans</h2>
            <button
              onClick={() => {
                setEditingLoan(null);
                setLoanModal(true);
              }}
              className="min-h-[48px] shrink-0 rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
            >
              + Add Loan
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
              <p className="text-sm uppercase tracking-wide text-neutral-400">
                Total owed
              </p>
              <h3 className="mt-2 break-words text-2xl font-bold text-red-400">
                {formatRM(loanSummary.owed)}
              </h3>
            </div>
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
              <p className="text-sm uppercase tracking-wide text-neutral-400">
                Monthly payments
              </p>
              <h3 className="mt-2 break-words text-2xl font-bold">
                {formatRM(loanSummary.monthly)}
              </h3>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {loans.length === 0 && (
              <p className="rounded-2xl border border-dashed border-neutral-700 p-8 text-center text-neutral-400">
                No loans yet.
              </p>
            )}
            {loans.map((loan) => (
              <div
                key={loan.id}
                className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words text-xl font-bold">
                      {loan.name}
                    </h3>
                    <p className="mt-1 text-sm text-neutral-400">
                      {loan.type} · {loan.interestRate}% p.a. ·{" "}
                      {formatRM(loan.monthlyPayment)}/month
                    </p>
                  </div>
                  <p className="shrink-0 text-xl font-bold text-red-400">
                    {formatRM(loan.balance)}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <select
                    value={payFrom[loan.id] ?? accounts[0]?.id ?? ""}
                    onChange={(e) =>
                      setPayFrom((prev) => ({
                        ...prev,
                        [loan.id]: e.target.value,
                      }))
                    }
                    className="min-h-[44px] rounded-xl border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm"
                    aria-label="Pay from account"
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        Pay from {a.bank}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() =>
                      recordLoanPayment(
                        loan,
                        payFrom[loan.id] ?? accounts[0]?.id ?? ""
                      )
                    }
                    disabled={accounts.length === 0 || loan.balance <= 0}
                    className="min-h-[44px] rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold hover:bg-green-500 disabled:opacity-50"
                  >
                    Record payment ({formatRM(loan.monthlyPayment)})
                  </button>
                  <button
                    onClick={() => {
                      setEditingLoan(loan);
                      setLoanModal(true);
                    }}
                    className="min-h-[44px] rounded-xl bg-neutral-800 px-4 py-2 text-sm font-semibold hover:bg-neutral-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeletingLoan(loan)}
                    className="min-h-[44px] rounded-xl bg-red-600/20 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-600/30"
                  >
                    Delete
                  </button>
                </div>
                <p className="mt-3 text-xs text-neutral-500">
                  Recording a payment reduces the loan balance and posts an
                  expense to the chosen account.
                </p>
              </div>
            ))}
          </div>

          <DebtPayoffPlanner loans={loans} />
        </section>
      </div>

      <Modal
        open={invModal}
        title={editingInv ? "Edit Investment" : "Add Investment"}
        onClose={() => {
          setInvModal(false);
          setEditingInv(null);
        }}
      >
        <InvestmentForm
          investment={editingInv}
          onSave={saveInvestment}
          onClose={() => {
            setInvModal(false);
            setEditingInv(null);
          }}
        />
      </Modal>

      <Modal
        open={loanModal}
        title={editingLoan ? "Edit Loan" : "Add Loan"}
        onClose={() => {
          setLoanModal(false);
          setEditingLoan(null);
        }}
      >
        <LoanForm
          loan={editingLoan}
          onSave={saveLoan}
          onClose={() => {
            setLoanModal(false);
            setEditingLoan(null);
          }}
        />
      </Modal>

      <ConfirmDeleteModal
        open={!!deletingInv}
        accountName={deletingInv?.name ?? ""}
        onCancel={() => setDeletingInv(null)}
        onConfirm={() => {
          if (!deletingInv) return;
          setInvestments((prev) => prev.filter((i) => i.id !== deletingInv.id));
          setDeletingInv(null);
        }}
      />

      <ConfirmDeleteModal
        open={!!deletingLoan}
        accountName={deletingLoan?.name ?? ""}
        onCancel={() => setDeletingLoan(null)}
        onConfirm={() => {
          if (!deletingLoan) return;
          setLoans((prev) => prev.filter((l) => l.id !== deletingLoan.id));
          setDeletingLoan(null);
        }}
      />
    </AppShell>
  );
}
