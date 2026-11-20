import { Account } from "../types/account";
import { Transaction } from "../types/transaction";
import { Bill } from "../types/bill";
import { Investment } from "../types/investment";
import { Loan } from "../types/loan";
import { Budget } from "../types/budget";

/** Format a number as Malaysian Ringgit, e.g. RM 1,234.56. */
export function formatRM(amount: number): string {
  return `RM ${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}`;
}

export function currentMonthKey(): string {
  return monthKey(new Date());
}

export function monthLabel(date: Date): string {
  return date.toLocaleString("en-MY", { month: "short" });
}

/** Net worth = cash in accounts + investments − loans owed. */
export function netWorth(
  accounts: Account[],
  investments: Investment[] = [],
  loans: Loan[] = []
): number {
  const cash = accounts.reduce((sum, a) => sum + a.balance, 0);
  const invested = investments.reduce(
    (sum, i) => sum + i.currentValue,
    0
  );
  const owed = loans.reduce((sum, l) => sum + l.balance, 0);
  return cash + invested - owed;
}

export function monthlyTotals(
  transactions: Transaction[],
  targetMonth: string = currentMonthKey()
) {
  const inMonth = transactions.filter(
    (t) => t.date.slice(0, 7) === targetMonth
  );

  const income = inMonth
    .filter((t) => t.type === "Income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = inMonth
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expenses,
    cashflow: income - expenses,
    savingsRate: income > 0 ? ((income - expenses) / income) * 100 : 0,
    count: inMonth.length,
  };
}

/** Last `count` months (oldest first) with income/expense per month. */
export function lastMonthsCashflow(
  transactions: Transaction[],
  count = 6
) {
  const now = new Date();
  const months: { month: string; income: number; expenses: number }[] = [];

  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(d);
    const totals = monthlyTotals(transactions, key);
    months.push({
      month: monthLabel(d),
      income: totals.income,
      expenses: totals.expenses,
    });
  }

  return months;
}

export function spendingByCategory(
  transactions: Transaction[],
  targetMonth: string = currentMonthKey()
) {
  const totals: Record<string, number> = {};

  transactions
    .filter((t) => t.type === "Expense" && t.date.slice(0, 7) === targetMonth)
    .forEach((t) => {
      totals[t.category] = (totals[t.category] ?? 0) + t.amount;
    });

  return Object.entries(totals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

/** Days from today until a bill's due day this month (negative = overdue). */
export function daysUntilDue(bill: Bill, today: Date = new Date()): number {
  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0
  ).getDate();
  const due = new Date(
    today.getFullYear(),
    today.getMonth(),
    Math.min(bill.dueDay, daysInMonth)
  );
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((due.getTime() - today.getTime()) / msPerDay);
}

export function billStatus(
  bill: Bill,
  today: Date = new Date()
): "paid" | "overdue" | "due-soon" | "upcoming" {
  if (bill.paidMonth === monthKey(today)) return "paid";
  const days = daysUntilDue(bill, today);
  if (days < 0) return "overdue";
  if (days <= 3) return "due-soon";
  return "upcoming";
}

/** Spent this month per budget category, with remaining amount. */
export function budgetProgress(
  budgets: Budget[],
  transactions: Transaction[],
  targetMonth: string = currentMonthKey()
) {
  const spent = spendingByCategory(transactions, targetMonth);

  return budgets.map((budget) => {
    const used =
      spent.find((s) => s.category === budget.category)?.amount ?? 0;
    return {
      ...budget,
      spent: used,
      remaining: budget.limit - used,
      percent:
        budget.limit > 0 ? Math.min(100, (used / budget.limit) * 100) : 0,
      over: used > budget.limit,
    };
  });
}
