import { Account } from "../types/account";
import { Transaction } from "../types/transaction";
import { Bill } from "../types/bill";
import { Investment } from "../types/investment";
import { Loan } from "../types/loan";
import { Budget } from "../types/budget";
import type { MalaysiaWealthState } from "../types/malaysia";
import {
  type CurrencyCode,
  formatMoney,
  loadCurrencyCode,
  loadPrivacyMode,
} from "./currency";

let activeCurrency: CurrencyCode | null = null;
let activeHidden: boolean | null = null;

export function setActiveFormatOptions(opts: {
  currency?: CurrencyCode;
  hidden?: boolean;
}) {
  if (opts.currency !== undefined) activeCurrency = opts.currency;
  if (opts.hidden !== undefined) activeHidden = opts.hidden;
}

/**
 * Format an amount in the user's active currency (default MYR / RM)
 * while respecting Privacy Mode (balance masking).
 */
export function formatRM(amount: number): string {
  const code = activeCurrency ?? loadCurrencyCode();
  const hidden = activeHidden ?? loadPrivacyMode();
  return formatMoney(amount, code, hidden);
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

/** Spendable cash across non-credit-card accounts. */
export function totalLiquidCash(accounts: Account[]): number {
  return accounts
    .filter((a) => a.accountType !== "Credit Card")
    .reduce((sum, a) => sum + a.balance, 0);
}

/** Total credit card debt owed. */
export function totalCreditCardDebt(accounts: Account[]): number {
  return accounts
    .filter((a) => a.accountType === "Credit Card")
    .reduce((sum, a) => sum + Math.max(0, a.balance), 0);
}

/** Net worth = cash + investments (+ optional EPF/ASB) − loans − credit cards. */
export function netWorth(
  accounts: Account[],
  investments: Investment[] = [],
  loans: Loan[] = [],
  malaysiaWealth?: MalaysiaWealthState
): number {
  const cash = totalLiquidCash(accounts);
  const cardDebt = totalCreditCardDebt(accounts);
  const invested = investments.reduce((sum, i) => sum + i.currentValue, 0);
  const owed = loans.reduce((sum, l) => sum + l.balance, 0);
  const epf =
    malaysiaWealth?.includeEpfInNetWorth
      ? malaysiaWealth.epfPersaraan +
        malaysiaWealth.epfSejahtera +
        malaysiaWealth.epfFleksibel
      : 0;
  const asb =
    malaysiaWealth?.includeAsbInNetWorth
      ? malaysiaWealth.asbBalance +
        malaysiaWealth.asmBalance +
        malaysiaWealth.tabungHajiBalance
      : 0;

  const prs =
    malaysiaWealth?.includePrsInNetWorth
      ? (malaysiaWealth.prsGrowth ?? 0) +
        (malaysiaWealth.prsConservative ?? 0)
      : 0;

  return cash + invested + epf + asb + prs - owed - cardDebt;
}

/**
 * Safe-to-Spend calculation:
 * Liquid cash minus unpaid bills for this month, divided by days remaining.
 */
export function safeToSpendMetrics(
  accounts: Account[],
  bills: Bill[],
  today: Date = new Date()
) {
  const totalCash = totalLiquidCash(accounts);
  const currentMonth = monthKey(today);
  const unpaidBillsTotal = bills
    .filter((b) => b.paidMonth !== currentMonth)
    .reduce((sum, b) => sum + b.amount, 0);

  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0
  ).getDate();
  const daysRemaining = Math.max(1, daysInMonth - today.getDate() + 1);
  const safeTotal = Math.max(0, totalCash - unpaidBillsTotal);
  const perDay = safeTotal / daysRemaining;

  return {
    totalCash,
    unpaidBillsTotal,
    safeTotal,
    perDay,
    daysRemaining,
  };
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

export interface NetWorthPoint {
  label: string;
  actual?: number;
  projected?: number;
}

/**
 * Reconstruct 5 past months of net worth backwards from current net worth +
 * cashflow, then project 6 future months using average monthly net savings.
 */
export function netWorthHistoryAndForecast(
  currentNetWorth: number,
  transactions: Transaction[],
  forecastMonths = 6,
  extraMonthlySavings = 0
): {
  points: NetWorthPoint[];
  avgMonthlySavings: number;
  projectedEndNetWorth: number;
} {
  const now = new Date();
  const pastMonths = 5;
  const pastData: { label: string; cashflow: number }[] = [];

  for (let i = pastMonths - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(d);
    const totals = monthlyTotals(transactions, key);
    pastData.push({
      label: monthLabel(d),
      cashflow: totals.cashflow,
    });
  }

  // Walk backwards from currentNetWorth to estimate historical snapshots.
  const actualValues: number[] = new Array(pastMonths).fill(currentNetWorth);
  let cursor = currentNetWorth;
  for (let i = pastMonths - 1; i >= 0; i--) {
    actualValues[i] = Math.round(cursor);
    cursor -= pastData[i].cashflow;
  }

  const recentNonZero = pastData
    .slice(-3)
    .filter((m) => m.cashflow !== 0)
    .map((m) => m.cashflow);
  const avgMonthlySavings =
    recentNonZero.length > 0
      ? recentNonZero.reduce((s, v) => s + v, 0) / recentNonZero.length
      : 0;

  const points: NetWorthPoint[] = pastData.map((m, idx) => ({
    label: m.label,
    actual: actualValues[idx],
    projected: idx === pastMonths - 1 ? actualValues[idx] : undefined,
  }));

  let forecastCursor = currentNetWorth;
  const monthlyGrowth = avgMonthlySavings + extraMonthlySavings;
  for (let i = 1; i <= forecastMonths; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    forecastCursor += monthlyGrowth;
    points.push({
      label: monthLabel(d),
      projected: Math.round(forecastCursor),
    });
  }

  return {
    points,
    avgMonthlySavings,
    projectedEndNetWorth: Math.round(forecastCursor),
  };
}

export interface FinancialHealth {
  score: number;
  grade: "Excellent" | "Strong" | "Fair" | "Needs Attention";
  savingsRate: number;
  emergencyMonths: number;
  overdueBills: number;
  summary: string;
}

/** 0-100 composite financial health score based on real metrics. */
export function calculateFinancialHealth(
  accounts: Account[],
  transactions: Transaction[],
  bills: Bill[],
  investments: Investment[],
  loans: Loan[]
): FinancialHealth {
  const cash = totalLiquidCash(accounts);
  const totalDebt =
    loans.reduce((s, l) => s + l.balance, 0) + totalCreditCardDebt(accounts);
  const totalAssets =
    cash + investments.reduce((s, i) => s + i.currentValue, 0);
  const month = monthlyTotals(transactions);
  const avgExpense = Math.max(1, month.expenses);
  const emergencyMonths = month.expenses > 0 ? cash / avgExpense : cash > 0 ? 6 : 0;
  const overdueBills = bills.filter((b) => billStatus(b) === "overdue").length;

  // 1. Savings rate score (0-35 pts)
  const savingsPts =
    month.income > 0
      ? Math.max(0, Math.min(35, (month.savingsRate / 30) * 35))
      : 18;

  // 2. Emergency runway score (0-30 pts, 6 months = full score)
  const runwayPts = Math.max(0, Math.min(30, (emergencyMonths / 6) * 30));

  // 3. Debt-to-asset ratio score (0-20 pts)
  const debtRatio = totalAssets > 0 ? totalDebt / totalAssets : totalDebt > 0 ? 1 : 0;
  const debtPts = Math.max(0, Math.min(20, (1 - Math.min(1, debtRatio)) * 20));

  // 4. Bill punctuality score (0-15 pts)
  const billPts = overdueBills === 0 ? 15 : Math.max(0, 15 - overdueBills * 5);

  const score = Math.round(savingsPts + runwayPts + debtPts + billPts);
  const grade: FinancialHealth["grade"] =
    score >= 80
      ? "Excellent"
      : score >= 65
        ? "Strong"
        : score >= 45
          ? "Fair"
          : "Needs Attention";

  const summary =
    overdueBills > 0
      ? `Settle ${overdueBills} overdue bill${overdueBills === 1 ? "" : "s"} first to boost your score.`
      : emergencyMonths < 3
        ? `Build cash runway from ${emergencyMonths.toFixed(1)} to 3+ months of expenses.`
        : month.savingsRate < 20 && month.income > 0
          ? `Push your savings rate above 20% (currently ${month.savingsRate.toFixed(0)}%).`
          : "Strong balance across cash runway, debt control, and savings rate.";

  return {
    score,
    grade,
    savingsRate: month.savingsRate,
    emergencyMonths,
    overdueBills,
    summary,
  };
}

export interface DebtStrategyResult {
  months: number;
  totalInterest: number;
  payoffOrder: string[];
}

function runPayoffSimulation(
  loans: Loan[],
  extraMonthly: number,
  strategy: "snowball" | "avalanche"
): DebtStrategyResult {
  const active = loans
    .filter((l) => l.balance > 0)
    .map((l) => ({
      name: l.name,
      balance: l.balance,
      rate: Math.max(0, l.interestRate) / 100 / 12,
      minPayment: Math.max(1, l.monthlyPayment),
    }));

  if (active.length === 0) {
    return { months: 0, totalInterest: 0, payoffOrder: [] };
  }

  let months = 0;
  let totalInterest = 0;
  const payoffOrder: string[] = [];
  const MAX_MONTHS = 480; // 40-year safety cap

  while (active.some((l) => l.balance > 0.01) && months < MAX_MONTHS) {
    months++;
    let pool = extraMonthly;

    // Add interest and apply minimum payments.
    for (const loan of active) {
      if (loan.balance <= 0.01) {
        pool += loan.minPayment;
        continue;
      }
      const interest = loan.balance * loan.rate;
      totalInterest += interest;
      loan.balance += interest;
      const pay = Math.min(loan.balance, loan.minPayment);
      loan.balance -= pay;
      if (loan.balance <= 0.01) {
        loan.balance = 0;
        if (!payoffOrder.includes(loan.name)) payoffOrder.push(loan.name);
        pool += loan.minPayment - pay;
      }
    }

    // Direct extra + freed minimum payments to target loan.
    const remaining = active.filter((l) => l.balance > 0.01);
    if (strategy === "snowball") {
      remaining.sort((a, b) => a.balance - b.balance);
    } else {
      remaining.sort((a, b) => b.rate - a.rate);
    }

    for (const target of remaining) {
      if (pool <= 0.01) break;
      const extraPay = Math.min(target.balance, pool);
      target.balance -= extraPay;
      pool -= extraPay;
      if (target.balance <= 0.01) {
        target.balance = 0;
        if (!payoffOrder.includes(target.name)) payoffOrder.push(target.name);
      }
    }
  }

  return {
    months,
    totalInterest: Math.round(totalInterest),
    payoffOrder,
  };
}

export function simulateDebtPayoff(loans: Loan[], extraMonthly = 0) {
  return {
    snowball: runPayoffSimulation(loans, extraMonthly, "snowball"),
    avalanche: runPayoffSimulation(loans, extraMonthly, "avalanche"),
  };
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
