"use client";

import { useMemo, useState } from "react";
import { Sparkles, Send, Check, ShieldCheck } from "lucide-react";
import AppShell from "../../components/AppShell";
import ProLockCard from "../../components/ProLockCard";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import { useFinance } from "../../hooks/useFinance";
import { calculateFinancialHealth, formatRM } from "../../lib/finance";
import {
  analyzeFinances,
  checkAffordability,
  suggestBudgets,
  type Insight,
  type Affordability,
} from "../../lib/atlas/insights";
import { answerAtlasQuestion } from "../../lib/atlas/chatEngine";
import type { ParsedQuickEntry } from "../../lib/naturalLanguage";
import type { Transaction } from "../../types/transaction";

const toneClass: Record<Insight["tone"], string> = {
  good: "border-emerald-500/35",
  warning: "border-amber-500/35",
  info: "border-neutral-800",
};

const toneBadge: Record<Insight["tone"], string> = {
  good: "bg-emerald-500/15 text-emerald-400",
  warning: "bg-amber-500/15 text-amber-400",
  info: "bg-neutral-800 text-neutral-300",
};

const QUICK_PROMPTS = [
  "How much is safe to spend today?",
  "What is my net worth?",
  "Which bills are due?",
  "How can I save more?",
  "Can I afford RM 1500?",
  "Log RM 18 nasi lemak Maybank",
];

interface ChatMsg {
  id: string;
  role: "user" | "atlas";
  text: string;
  suggestedLog?: ParsedQuickEntry;
  logged?: boolean;
}

export default function AtlasPage() {
  const finance = useFinance();
  const { isPro } = useAppPreferences();
  const [applied, setApplied] = useState<string[]>([]);
  const [amount, setAmount] = useState("");
  const [verdict, setVerdict] = useState<Affordability | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      role: "atlas",
      text: "Hi! I'm Atlas — your private, 100% offline financial assistant. Ask me anything about your spending, bills, net worth, or type something like \"Log RM 18 nasi lemak Maybank\".",
    },
  ]);

  const snapshot = useMemo(
    () => ({
      accounts: finance.accounts,
      transactions: finance.transactions,
      bills: finance.bills,
      budgets: finance.budgets,
      investments: finance.investments,
      loans: finance.loans,
    }),
    [
      finance.accounts,
      finance.transactions,
      finance.bills,
      finance.budgets,
      finance.investments,
      finance.loans,
    ]
  );

  // Insights & health score compute live automatically — no button required.
  const insights = useMemo(() => analyzeFinances(snapshot), [snapshot]);
  const suggestions = useMemo(
    () => suggestBudgets(finance.transactions),
    [finance.transactions]
  );
  const health = useMemo(
    () =>
      calculateFinancialHealth(
        finance.accounts,
        finance.transactions,
        finance.bills,
        finance.investments,
        finance.loans
      ),
    [
      finance.accounts,
      finance.transactions,
      finance.bills,
      finance.investments,
      finance.loans,
    ]
  );

  function askAtlas(promptText?: string) {
    const query = (promptText ?? chatInput).trim();
    if (!query) return;
    const reply = answerAtlasQuestion(query, snapshot);
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", text: query },
      {
        id: crypto.randomUUID(),
        role: "atlas",
        text: reply.text,
        suggestedLog: reply.suggestedLog,
      },
    ]);
    if (!promptText) setChatInput("");
  }

  function confirmSuggestedLog(msgId: string, parsed: ParsedQuickEntry) {
    const accountId = parsed.accountId ?? finance.accounts[0]?.id;
    if (!accountId || !parsed.amount) return;
    const txn: Transaction = {
      id: crypto.randomUUID(),
      type: parsed.type,
      accountId,
      category: parsed.category,
      amount: parsed.amount,
      note: parsed.note,
      date: new Date().toISOString().split("T")[0],
      taxReliefTag: parsed.taxReliefTag,
    };
    finance.addTransaction(txn);
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, logged: true } : m))
    );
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
    setVerdict(checkAffordability(value, snapshot));
  }

  if (!isPro) {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-4xl p-4 sm:p-6 lg:p-10">
          <ProLockCard
            title="Atlas AI is a WealthOS Pro Feature"
            description="Chat with Atlas AI about your real money, log expenses in plain English, get live spending insights, smart budget suggestions, and purchase affordability checks."
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-10">
        {/* Header + Health Score pill */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              On-Device AI · Works 100% Offline
            </div>
            <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Atlas AI
            </h1>
            <p className="mt-1.5 text-sm text-neutral-400">
              Ask questions about your real money, log expenses in plain
              English, and get live financial insights.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-950 px-4 py-3">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                Health Score
              </p>
              <p className="text-lg font-extrabold tabular-nums text-white">
                {health.score}/100{" "}
                <span className="text-xs font-semibold text-emerald-400">
                  {health.grade}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Conversational Atlas Chat */}
        <section className="rounded-3xl border border-neutral-800 bg-neutral-950 p-4 sm:p-6">
          <div className="max-h-[340px] space-y-3 overflow-y-auto pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-emerald-600 font-medium text-white"
                      : "border border-neutral-800 bg-neutral-900 text-neutral-200"
                  }`}
                >
                  <p>{m.text}</p>
                  {m.suggestedLog && (
                    <div className="mt-3">
                      {m.logged ? (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-300">
                          <Check className="h-3.5 w-3.5" />
                          Logged &amp; balance updated
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            confirmSuggestedLog(m.id, m.suggestedLog!)
                          }
                          disabled={finance.accounts.length === 0}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-black hover:bg-emerald-400 disabled:opacity-40"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Confirm &amp; Log
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick prompts */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {QUICK_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => askAtlas(p)}
                className="shrink-0 rounded-full border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs text-neutral-300 transition hover:border-emerald-500/40 hover:text-white"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askAtlas();
            }}
            className="mt-3 flex gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder='Ask Atlas or type "Log RM 15 coffee Maybank"...'
              className="min-h-[48px] min-w-0 flex-1 rounded-xl border border-neutral-800 bg-neutral-900 px-4 text-sm text-white placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-black hover:bg-emerald-400"
            >
              <Send className="h-4 w-4" />
              Ask
            </button>
          </form>
        </section>

        {/* Live Automatic Insights */}
        <section>
          <h2 className="text-xl font-bold sm:text-2xl">Live Insights</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {insights.map((insight) => (
              <div
                key={insight.title}
                className={`rounded-2xl border bg-neutral-950 p-5 ${toneClass[insight.tone]}`}
              >
                <span
                  className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold ${toneBadge[insight.tone]}`}
                >
                  {insight.tone === "good"
                    ? "On track"
                    : insight.tone === "warning"
                      ? "Watch out"
                      : "Insight"}
                </span>
                <h3 className="mt-3 text-base font-bold text-white">
                  {insight.title}
                </h3>
                <p className="mt-1 text-sm text-neutral-300">
                  {insight.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Smart Budget Suggestions */}
        {suggestions.length > 0 && (
          <section>
            <h2 className="text-xl font-bold sm:text-2xl">
              Smart Budget Suggestions
            </h2>
            <p className="mt-1 text-sm text-neutral-400">
              3-month average spending + 10% safety buffer.
            </p>
            <div className="mt-4 space-y-3">
              {suggestions.map((s) => (
                <div
                  key={s.category}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-800 bg-neutral-950 p-4"
                >
                  <div className="min-w-0">
                    <h3 className="font-bold text-white">{s.category}</h3>
                    <p className="text-xs text-neutral-400 sm:text-sm">
                      Avg {formatRM(s.average)}/mo → suggested{" "}
                      {formatRM(s.suggested)}/mo
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => applySuggestion(s.category, s.suggested)}
                    disabled={applied.includes(s.category)}
                    className="min-h-[42px] shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold hover:bg-emerald-500 disabled:opacity-50"
                  >
                    {applied.includes(s.category)
                      ? "Applied"
                      : "Apply as budget"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Affordability Checker */}
        <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5 sm:p-6">
          <h2 className="text-xl font-bold sm:text-2xl">Can I afford this?</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Checks your liquid cash, monthly cashflow, and 3-month emergency
            buffer.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <input
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Purchase amount"
              className="min-h-[48px] w-full flex-1 rounded-xl border border-neutral-800 bg-neutral-900 px-4 text-white sm:w-auto"
              aria-label="Purchase amount"
            />
            <button
              type="button"
              onClick={check}
              className="min-h-[48px] rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-black hover:bg-amber-400"
            >
              Check
            </button>
          </div>

          {verdict && (
            <div
              className={`mt-4 rounded-2xl border p-4 ${
                verdict.verdict === "yes"
                  ? "border-emerald-500/40 bg-emerald-500/10"
                  : verdict.verdict === "tight"
                    ? "border-amber-500/40 bg-amber-500/10"
                    : "border-rose-500/40 bg-rose-500/10"
              }`}
            >
              <h3 className="text-lg font-bold text-white">
                {verdict.headline}
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-200">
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
