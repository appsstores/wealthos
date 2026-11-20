"use client";

import { useMemo, useState } from "react";
import AppShell from "../../components/AppShell";
import Modal from "../../components/Modal";
import ConfirmDeleteModal from "../../components/ConfirmDeleteModal";
import { useFinance } from "../../hooks/useFinance";
import { budgetProgress, formatRM } from "../../lib/finance";
import { expenseCategories } from "../../data/categories";
import { Budget } from "../../types/budget";
import { Goal } from "../../types/goal";

const inputClass = "w-full rounded-xl bg-neutral-800 p-4";
const labelClass = "mb-2 block text-sm font-medium text-neutral-300";

function BudgetForm({
  budget,
  usedCategories,
  onSave,
  onClose,
}: {
  budget: Budget | null;
  usedCategories: string[];
  onSave: (b: Budget) => void;
  onClose: () => void;
}) {
  const available = expenseCategories.filter(
    (c) => !usedCategories.includes(c) || c === budget?.category
  );
  const [category, setCategory] = useState(
    budget?.category ?? available[0] ?? "Food"
  );
  const [limit, setLimit] = useState(budget?.limit.toString() ?? "");

  function save() {
    const value = Number(limit);
    if (!category || isNaN(value) || value <= 0) return;
    onSave({
      id: budget?.id ?? crypto.randomUUID(),
      category,
      limit: value,
    });
    onClose();
  }

  return (
    <div className="space-y-5">
      <div>
        <label className={labelClass}>Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={inputClass}
        >
          {available.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>Monthly limit (RM)</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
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
          {budget ? "Save Changes" : "Add Budget"}
        </button>
      </div>
    </div>
  );
}

function GoalForm({
  goal,
  onSave,
  onClose,
}: {
  goal: Goal | null;
  onSave: (g: Goal) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(goal?.name ?? "");
  const [target, setTarget] = useState(goal?.target.toString() ?? "");
  const [saved, setSaved] = useState(goal?.saved.toString() ?? "0");
  const [deadline, setDeadline] = useState(goal?.deadline ?? "");

  function save() {
    const t = Number(target);
    const s = Number(saved);
    if (!name.trim() || isNaN(t) || t <= 0 || isNaN(s) || s < 0) return;
    onSave({
      id: goal?.id ?? crypto.randomUUID(),
      name: name.trim(),
      target: t,
      saved: s,
      deadline,
    });
    onClose();
  }

  return (
    <div className="space-y-5">
      <div>
        <label className={labelClass}>Goal name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
          placeholder="e.g. Emergency Fund"
        />
      </div>
      <div>
        <label className={labelClass}>Target (RM)</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className={inputClass}
          placeholder="0.00"
        />
      </div>
      <div>
        <label className={labelClass}>Already saved (RM)</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={saved}
          onChange={(e) => setSaved(e.target.value)}
          className={inputClass}
          placeholder="0.00"
        />
      </div>
      <div>
        <label className={labelClass}>Target date (optional)</label>
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className={inputClass}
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
          {goal ? "Save Changes" : "Add Goal"}
        </button>
      </div>
    </div>
  );
}

export default function PlanPage() {
  const { transactions, budgets, setBudgets, goals, setGoals } = useFinance();
  const [budgetModal, setBudgetModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<Budget | null>(null);
  const [goalModal, setGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<Goal | null>(null);
  const [contribute, setContribute] = useState<Record<string, string>>({});

  const progress = useMemo(
    () => budgetProgress(budgets, transactions),
    [budgets, transactions]
  );

  function saveBudget(b: Budget) {
    setBudgets((prev) => {
      const exists = prev.some((x) => x.id === b.id);
      return exists
        ? prev.map((x) => (x.id === b.id ? b : x))
        : [...prev, b];
    });
  }

  function saveGoal(g: Goal) {
    setGoals((prev) => {
      const exists = prev.some((x) => x.id === g.id);
      return exists
        ? prev.map((x) => (x.id === g.id ? g : x))
        : [...prev, g];
    });
  }

  function addContribution(goal: Goal) {
    const amount = Number(contribute[goal.id] ?? "");
    if (isNaN(amount) || amount <= 0) return;
    saveGoal({ ...goal, saved: goal.saved + amount });
    setContribute((prev) => ({ ...prev, [goal.id]: "" }));
  }

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
        <h1 className="text-3xl font-bold sm:text-5xl">🎯 Plan</h1>
        <p className="mt-3 text-neutral-400">
          Monthly budgets per category and savings goals — spending is counted
          live from your transactions this month.
        </p>

        {/* Budgets */}
        <section className="mt-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="text-2xl font-bold sm:text-3xl">Monthly Budgets</h2>
            <button
              onClick={() => {
                setEditingBudget(null);
                setBudgetModal(true);
              }}
              className="min-h-[48px] shrink-0 rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
            >
              + Add Budget
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {progress.length === 0 && (
              <p className="rounded-2xl border border-dashed border-neutral-700 p-8 text-center text-neutral-400">
                No budgets yet.
              </p>
            )}
            {progress.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words text-xl font-bold">
                      {b.category}
                    </h3>
                    <p className="mt-1 text-sm text-neutral-400">
                      {formatRM(b.spent)} spent of {formatRM(b.limit)}
                      {b.over
                        ? ` · ${formatRM(b.spent - b.limit)} over`
                        : ` · ${formatRM(b.remaining)} left`}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      b.over
                        ? "bg-red-500/20 text-red-400"
                        : "bg-green-500/20 text-green-400"
                    }`}
                  >
                    {b.percent.toFixed(0)}%
                  </span>
                </div>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-neutral-800">
                  <div
                    className={`h-full rounded-full ${
                      b.over ? "bg-red-500" : "bg-green-500"
                    }`}
                    style={{ width: `${b.percent}%` }}
                  />
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      setEditingBudget(b);
                      setBudgetModal(true);
                    }}
                    className="min-h-[44px] rounded-xl bg-neutral-800 px-4 py-2 text-sm font-semibold hover:bg-neutral-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeletingBudget(b)}
                    className="min-h-[44px] rounded-xl bg-red-600/20 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-600/30"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Goals */}
        <section className="mt-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="text-2xl font-bold sm:text-3xl">Savings Goals</h2>
            <button
              onClick={() => {
                setEditingGoal(null);
                setGoalModal(true);
              }}
              className="min-h-[48px] shrink-0 rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
            >
              + Add Goal
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {goals.length === 0 && (
              <p className="rounded-2xl border border-dashed border-neutral-700 p-8 text-center text-neutral-400">
                No goals yet.
              </p>
            )}
            {goals.map((goal) => {
              const pct =
                goal.target > 0
                  ? Math.min(100, (goal.saved / goal.target) * 100)
                  : 0;
              return (
                <div
                  key={goal.id}
                  className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words text-xl font-bold">
                        {goal.name}
                      </h3>
                      <p className="mt-1 text-sm text-neutral-400">
                        {formatRM(goal.saved)} of {formatRM(goal.target)}
                        {goal.deadline ? ` · by ${goal.deadline}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-green-500/20 px-3 py-1 text-xs font-semibold text-green-400">
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-4 h-3 overflow-hidden rounded-full bg-neutral-800">
                    <div
                      className="h-full rounded-full bg-green-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={contribute[goal.id] ?? ""}
                      onChange={(e) =>
                        setContribute((prev) => ({
                          ...prev,
                          [goal.id]: e.target.value,
                        }))
                      }
                      placeholder="Add RM..."
                      className="min-h-[44px] w-32 rounded-xl border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm"
                      aria-label={`Add savings to ${goal.name}`}
                    />
                    <button
                      onClick={() => addContribution(goal)}
                      className="min-h-[44px] rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold hover:bg-green-500"
                    >
                      Add savings
                    </button>
                    <button
                      onClick={() => {
                        setEditingGoal(goal);
                        setGoalModal(true);
                      }}
                      className="min-h-[44px] rounded-xl bg-neutral-800 px-4 py-2 text-sm font-semibold hover:bg-neutral-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeletingGoal(goal)}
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
      </div>

      <Modal
        open={budgetModal}
        title={editingBudget ? "Edit Budget" : "Add Budget"}
        onClose={() => {
          setBudgetModal(false);
          setEditingBudget(null);
        }}
      >
        <BudgetForm
          budget={editingBudget}
          usedCategories={budgets.map((b) => b.category)}
          onSave={saveBudget}
          onClose={() => {
            setBudgetModal(false);
            setEditingBudget(null);
          }}
        />
      </Modal>

      <Modal
        open={goalModal}
        title={editingGoal ? "Edit Goal" : "Add Goal"}
        onClose={() => {
          setGoalModal(false);
          setEditingGoal(null);
        }}
      >
        <GoalForm
          goal={editingGoal}
          onSave={saveGoal}
          onClose={() => {
            setGoalModal(false);
            setEditingGoal(null);
          }}
        />
      </Modal>

      <ConfirmDeleteModal
        open={!!deletingBudget}
        accountName={deletingBudget?.category ?? ""}
        onCancel={() => setDeletingBudget(null)}
        onConfirm={() => {
          if (!deletingBudget) return;
          setBudgets((prev) => prev.filter((b) => b.id !== deletingBudget.id));
          setDeletingBudget(null);
        }}
      />

      <ConfirmDeleteModal
        open={!!deletingGoal}
        accountName={deletingGoal?.name ?? ""}
        onCancel={() => setDeletingGoal(null)}
        onConfirm={() => {
          if (!deletingGoal) return;
          setGoals((prev) => prev.filter((g) => g.id !== deletingGoal.id));
          setDeletingGoal(null);
        }}
      />
    </AppShell>
  );
}
