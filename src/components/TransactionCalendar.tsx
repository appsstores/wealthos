"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Transaction } from "../types/transaction";
import type { Account } from "../types/account";
import { getCategoryMeta } from "../lib/categoryIcons";
import { useAppPreferences } from "../context/AppPreferencesContext";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export default function TransactionCalendar({
  transactions,
  accounts,
  onEdit,
}: {
  transactions: Transaction[];
  accounts: Account[];
  onEdit: (id: string) => void;
}) {
  const { formatAmount, privacyMode, isPro } = useAppPreferences();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth()); // 0-indexed
  const [proPrompt, setProPrompt] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string>(
    `${today.getFullYear()}-${pad2(today.getMonth() + 1)}-${pad2(today.getDate())}`
  );

  const monthPrefix = `${year}-${pad2(month + 1)}`;

  const { dayMap, monthIncome, monthExpense } = useMemo(() => {
    const map = new Map<
      string,
      { income: number; expense: number; items: Transaction[] }
    >();
    let inc = 0;
    let exp = 0;

    for (const t of transactions) {
      if (!t.date.startsWith(monthPrefix)) continue;
      const entry = map.get(t.date) ?? { income: 0, expense: 0, items: [] };
      if (t.type === "Income") {
        entry.income += t.amount;
        inc += t.amount;
      } else if (t.type === "Expense") {
        entry.expense += t.amount;
        exp += t.amount;
      }
      entry.items.push(t);
      map.set(t.date, entry);
    }
    return { dayMap: map, monthIncome: inc, monthExpense: exp };
  }, [transactions, monthPrefix]);

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthTitle = new Date(year, month, 1).toLocaleString("en-MY", {
    month: "long",
    year: "numeric",
  });

  function prevMonth() {
    if (!isPro) {
      setProPrompt(true);
      return;
    }
    setProPrompt(false);
    if (month === 0) {
      setYear((y) => y - 1);
      setMonth(11);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (!isPro) {
      setProPrompt(true);
      return;
    }
    setProPrompt(false);
    if (month === 11) {
      setYear((y) => y + 1);
      setMonth(0);
    } else {
      setMonth((m) => m + 1);
    }
  }

  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const todayKey = `${today.getFullYear()}-${pad2(today.getMonth() + 1)}-${pad2(today.getDate())}`;
  const selectedData = dayMap.get(selectedDay);

  return (
    <div className="space-y-5">
      {/* Month header + summary strip */}
      <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800 hover:text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <h2 className="text-lg font-bold text-white sm:text-xl">
            {monthTitle}
          </h2>

          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800 hover:text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {proPrompt && !isPro && (
          <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-950/30 px-3.5 py-2 text-center text-xs text-amber-200">
            Free plan shows the current month only. Unlock{" "}
            <a href="/pro" className="font-bold underline">
              WealthOS Pro
            </a>{" "}
            to browse past &amp; future calendar months.
          </p>
        )}

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-neutral-800/80 bg-neutral-900/50 p-3 text-center">
          <div>
            <p className="text-[11px] text-neutral-400">Income</p>
            <p className="mt-0.5 truncate text-xs font-bold tabular-nums text-emerald-400 sm:text-sm">
              +{formatAmount(monthIncome)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-neutral-400">Expense</p>
            <p className="mt-0.5 truncate text-xs font-bold tabular-nums text-rose-400 sm:text-sm">
              -{formatAmount(monthExpense)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-neutral-400">Net</p>
            <p
              className={`mt-0.5 truncate text-xs font-bold tabular-nums sm:text-sm ${
                monthIncome - monthExpense >= 0
                  ? "text-amber-300"
                  : "text-rose-400"
              }`}
            >
              {formatAmount(monthIncome - monthExpense)}
            </p>
          </div>
        </div>

        {/* Weekday labels */}
        <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-1">
              {w}
            </div>
          ))}
        </div>

        {/* Calendar day cells */}
        <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5">
          {cells.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="min-h-[60px] sm:min-h-[72px]" />;
            }
            const dateStr = `${monthPrefix}-${pad2(day)}`;
            const stats = dayMap.get(dateStr);
            const isSelected = selectedDay === dateStr;
            const isToday = todayKey === dateStr;

            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => setSelectedDay(dateStr)}
                className={`flex min-h-[60px] flex-col items-start justify-between rounded-xl border p-1.5 text-left transition sm:min-h-[72px] sm:p-2 ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-500/15"
                    : isToday
                      ? "border-neutral-600 bg-neutral-900"
                      : "border-neutral-900 bg-neutral-900/40 hover:border-neutral-700"
                }`}
              >
                <span
                  className={`text-xs font-semibold ${
                    isSelected
                      ? "text-emerald-300"
                      : isToday
                        ? "text-white"
                        : "text-neutral-300"
                  }`}
                >
                  {day}
                </span>

                {stats && (
                  <div className="w-full space-y-0.5 overflow-hidden text-[9px] font-bold tabular-nums leading-tight sm:text-[10px]">
                    {stats.income > 0 && (
                      <p className="truncate text-emerald-400">
                        {privacyMode ? "+••" : `+${Math.round(stats.income)}`}
                      </p>
                    )}
                    {stats.expense > 0 && (
                      <p className="truncate text-rose-400">
                        {privacyMode ? "-••" : `-${Math.round(stats.expense)}`}
                      </p>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Activity */}
      <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            Activity on {selectedDay}
          </h3>
          <span className="text-xs text-neutral-400">
            {selectedData?.items.length ?? 0} transaction
            {(selectedData?.items.length ?? 0) === 1 ? "" : "s"}
          </span>
        </div>

        {!selectedData || selectedData.items.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-neutral-800 py-6 text-center text-sm text-neutral-500">
            No transactions logged on this date.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {selectedData.items.map((t) => {
              const meta = getCategoryMeta(t.category);
              const Icon = meta.icon;
              const acc = accounts.find((a) => a.id === t.accountId);
              const color =
                t.type === "Income"
                  ? "text-emerald-400"
                  : t.type === "Expense"
                    ? "text-rose-400"
                    : "text-sky-400";
              const sign =
                t.type === "Income" ? "+" : t.type === "Expense" ? "-" : "";

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onEdit(t.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-neutral-900 bg-neutral-900/50 px-3.5 py-3 text-left transition hover:border-neutral-700"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.bg} ${meta.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {t.category}
                      </p>
                      <p className="truncate text-xs text-neutral-500">
                        {t.note || acc?.bank || t.type}
                      </p>
                    </div>
                  </div>
                  <p className={`shrink-0 text-sm font-bold tabular-nums ${color}`}>
                    {sign}
                    {formatAmount(t.amount)}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
