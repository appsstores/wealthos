import type { Account } from "../types/account";
import type { Transaction } from "../types/transaction";
import type { RecurringTransaction } from "../types/recurring";
import { applyTransactionEffect } from "./storage";

/** Local date as YYYY-MM-DD (no UTC shift). */
export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDate(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function formatDate(date: Date): string {
  return todayKey(date);
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** Next date one period after `key`, clamping monthly dates (31 Jan -> 28 Feb). */
export function advanceDueDate(
  key: string,
  frequency: RecurringTransaction["frequency"]
): string {
  const date = parseDate(key);
  if (frequency === "weekly") {
    date.setDate(date.getDate() + 7);
    return formatDate(date);
  }
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const nextMonth = month === 12 ? 0 : month;
  const nextYear = month === 12 ? year + 1 : year;
  const clampedDay = Math.min(day, daysInMonth(nextYear, nextMonth));
  return formatDate(new Date(nextYear, nextMonth, clampedDay));
}

export function frequencyLabel(
  frequency: RecurringTransaction["frequency"]
): string {
  return frequency === "weekly" ? "Weekly" : "Monthly";
}

/** One posted transaction for a rule on a given date. */
export function transactionForRule(
  rule: RecurringTransaction,
  date: string
): Transaction {
  return {
    id: crypto.randomUUID(),
    type: rule.type,
    accountId: rule.accountId,
    toAccountId:
      rule.type === "Transfer" ? rule.toAccountId : undefined,
    category: rule.category,
    amount: rule.amount,
    note: rule.note,
    date,
  };
}

/**
 * Post every active rule whose next due date is today or in the past.
 * Pure — returns new collections, or the inputs unchanged when nothing
 * is due. Caps at 12 postings per rule so a rule left untouched for a
 * year does not flood the account with a year's worth of entries at
 * once; the next due date is left at the next unposted date.
 */
export function processDueRecurring(
  rules: RecurringTransaction[],
  transactions: Transaction[],
  accounts: Account[],
  today = todayKey()
): {
  rules: RecurringTransaction[];
  transactions: Transaction[];
  accounts: Account[];
  postedCount: number;
} {
  let nextTransactions = transactions;
  let nextAccounts = accounts;
  let postedCount = 0;
  let changed = false;

  const nextRules = rules.map((rule) => {
    if (!rule.active) return rule;
    let due = rule.nextDueDate;
    let postings = 0;
    let updatedRule = rule;
    while (due <= today && postings < 12) {
      const transaction = transactionForRule(rule, due);
      nextTransactions = [transaction, ...nextTransactions];
      nextAccounts = applyTransactionEffect(nextAccounts, transaction, 1);
      due = advanceDueDate(due, rule.frequency);
      postings += 1;
      postedCount += 1;
      changed = true;
      updatedRule = { ...rule, nextDueDate: due };
    }
    return updatedRule;
  });

  if (!changed) {
    return { rules, transactions, accounts, postedCount: 0 };
  }
  return { rules: nextRules, transactions: nextTransactions, accounts: nextAccounts, postedCount };
}
