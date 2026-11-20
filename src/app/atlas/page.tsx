"use client";

import { useState } from "react";
import AppShell from "../../components/AppShell";
import { useFinance } from "../../hooks/useFinance";
import { formatRM } from "../../lib/finance";
import {
  analyzeFinances,
  checkAffordability,
  suggestBudgets,
  Insight,
  Affordability,
} from "../../lib/atlas/insights";

const toneClass: Record<Insight["tone"], string> = {
  good: "border-green-500/40",
  warning: "border-amber-500/40",
  info: "border-neutral-700",
};

const toneBadge: Record<Insight["tone"], string> = {
  good: "bg-green-500/20 text-green-400",
  warning: "bg-amber-500/20 text-amber-400",
  info: "bg-neutral-700 text-neutral-300",
};

export default function AtlasPage() {
  const finance = useFinance();
  const [insights, setInsights] = useState<Insight[] | null>(null);
  const [suggestions, setSuggestions] = useState<
    ReturnType<typeof suggestBudgets> | null
  >(null);
  const [applied, setApplied] = useState<string[]>([]);
  const [amount, setAmount] = useState("");
  const [verdict, setVerdict] = useState<Affordability | null>(null);

  function runAnalysis() {
    setInsights(
      analyzeFinances({
        accounts: finance.accounts,
        transactions: finance.transactions,
        bills: finance.bills,
        budgets: finance.budgets,
        investments: finance.investments,
        loans: finance.loans,
      })
    );
    setSuggestions(suggestBudgets(finance.transactions));
  }

  function applySuggestion(category: string, suggested: number) {
    finance.setBudgets((prev) => {
      const exists = prev.find((b) => b.category === category);
      if (exists) {
        return prev.map((b) =>
          b.category === category ? { ...b, limit: suggested } : b
        );
      }
      return [
        ...prev,
        { id: crypto.randomUUID(), category, limit: suggested },
      ];
    });
    setApplied((prev) => [...prev, category]);
  }

  function check() {
    const value = Number(amount);
    if (isNaN(value) || value <= 0) return;
    setVerdict(
      checkAffordability(value, {
        accounts: finance.accounts,
        transactions: finance.transactions,
        bills: finance.bills,
        budgets: finance.budgets,
        investments: finance.investments,
        loans: finance.loans,
      })
    );
  }

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
        <h1 className="text-3xl font-bold sm:text-5xl">🤖 Atlas AI</h1>
        <p className="mt-3 text-neutral-400">
          Your financial assistant. Everything below is computed on your
          device from your real accounts, transactions, bills and budgets —
          no data leaves your browser and no API key is needed.
        </p>

        <button
          onClick={runAnalysis}
          className="mt-6 min-h-[52px] rounded-xl bg-green-600 px-6 py-3 font-semibold hover:bg-green-500"
        >
          ✨ Analyze my finances
        </button>

        {insights === null && (
          <p className="mt-6 rounded-2xl border border-dashed border-neutral-700 p-8 text-center text-neutral-400">
            Tap “Analyze my finances” and Atlas will read your data and
            highlight what matters — top spending, cashflow, bills due and
            budgets at risk.
          </p>
        )}

        {insights !== null && (
          <div className="mt-6 space-y-4">
            {insights.map((insight) => (
              <div
                key={insight.title}
                className={`rounded-2xl border bg-neutral-900 p-5 ${toneClass[insight.tone]}`}
              >
                <span
                  className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${toneBadge[insight.tone]}`}
                >
                  {insight.tone === "good"
                    ? "On track"
                    : insight.tone === "warning"
                      ? "Watch out"
                      : "Insight"}
                </span>
                <h3 className="mt-3 text-xl font-bold">{insight.title}</h3>
                <p className="mt-1 text-neutral-300">{insight.detail}</p>
              </div>
            ))}
          </div>
        )}

        {suggestions !== null && suggestions.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Budget suggestions
            </h2>
            <p className="mt-2 text-neutral-400">
              Based on your average spending over the last 3 months, plus a
              10% buffer.
            </p>
            <div className="mt-4 space-y-3">
              {suggestions.map((s) => (
                <div
                  key={s.category}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
                >
                  <div className="min-w-0">
                    <h3 className="font-bold">{s.category}</h3>
                    <p className="text-sm text-neutral-400">
                      Average {formatRM(s.average)}/month → suggested{" "}
                      {formatRM(s.suggested)}/month
                    </p>
                  </div>
                  <button
                    onClick={() => applySuggestion(s.category, s.suggested)}
                    disabled={applied.includes(s.category)}
                    className="min-h-[44px] shrink-0 rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold hover:bg-green-500 disabled:opacity-50"
                  >
                    {applied.includes(s.category)
                      ? "✓ Applied"
                      : "Apply as budget"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-10 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Can I afford this?
          </h2>
          <p className="mt-2 text-neutral-400">
            Atlas checks your cash, this month&apos;s cashflow and a 3-month
            emergency buffer before giving a verdict.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <input
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount in RM"
              className="min-h-[52px] w-full flex-1 rounded-xl border border-neutral-700 bg-neutral-800 p-4 sm:w-auto"
              aria-label="Purchase amount in RM"
            />
            <button
              onClick={check}
              className="min-h-[52px] rounded-xl bg-orange-600 px-6 py-3 font-semibold hover:bg-orange-500"
            >
              Check
            </button>
          </div>

          {verdict && (
            <div
              className={`mt-5 rounded-2xl border p-5 ${
                verdict.verdict === "yes"
                  ? "border-green-500/40 bg-green-500/10"
                  : verdict.verdict === "tight"
                    ? "border-amber-500/40 bg-amber-500/10"
                    : "border-red-500/40 bg-red-500/10"
              }`}
            >
              <h3 className="text-xl font-bold">{verdict.headline}</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-neutral-200">
                {verdict.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
