import { Account } from "../../types/account";
import { Transaction } from "../../types/transaction";
import { Bill } from "../../types/bill";
import { Budget } from "../../types/budget";
import { Investment } from "../../types/investment";
import { Loan } from "../../types/loan";
import {
  billStatus,
  budgetProgress,
  currentMonthKey,
  formatRM,
  monthlyTotals,
  monthKey,
  netWorth,
  spendingByCategory,
} from "../finance";

export interface Insight {
  title: string;
  detail: string;
  tone: "good" | "warning" | "info";
}

export interface FinanceSnapshot {
  accounts: Account[];
  transactions: Transaction[];
  bills: Bill[];
  budgets: Budget[];
  investments: Investment[];
  loans: Loan[];
}

/**
 * Atlas AI — computed locally from the user's own stored data.
 * No external API key is needed; every insight cites real numbers.
 */
export function analyzeFinances(data: FinanceSnapshot): Insight[] {
  const { accounts, transactions, bills, budgets, investments, loans } = data;
  const insights: Insight[] = [];
  const now = new Date();
  const thisMonth = currentMonthKey();
  const lastMonth = monthKey(
    new Date(now.getFullYear(), now.getMonth() - 1, 1)
  );

  const worth = netWorth(accounts, investments, loans);
  insights.push({
    title: "Your net worth",
    detail: `You are worth ${formatRM(worth)} across ${accounts.length} account${
      accounts.length === 1 ? "" : "s"
    }${investments.length ? `, ${investments.length} investment${investments.length === 1 ? "" : "s"}` : ""}${
      loans.length ? `, minus ${formatRM(loans.reduce((s, l) => s + l.balance, 0))} in loans` : ""
    }.`,
    tone: worth >= 0 ? "good" : "warning",
  });

  const current = monthlyTotals(transactions, thisMonth);
  const previous = monthlyTotals(transactions, lastMonth);

  if (current.income > 0 || current.expenses > 0) {
    insights.push({
      title: "This month's cashflow",
      detail:
        current.cashflow >= 0
          ? `You are ${formatRM(current.cashflow)} ahead this month — ${formatRM(
              current.income
            )} in, ${formatRM(current.expenses)} out. That's a ${current.savingsRate.toFixed(
              0
            )}% savings rate.`
          : `You are ${formatRM(Math.abs(current.cashflow))} over budget this month — ${formatRM(
              current.income
            )} in, ${formatRM(current.expenses)} out.`,
      tone: current.cashflow >= 0 ? "good" : "warning",
    });
  }

  if (previous.expenses > 0 && current.expenses > 0) {
    const change =
      ((current.expenses - previous.expenses) / previous.expenses) * 100;
    insights.push({
      title: "Spending vs last month",
      detail:
        change <= 0
          ? `Spending is down ${Math.abs(change).toFixed(0)}% vs last month (${formatRM(
              previous.expenses
            )} → ${formatRM(current.expenses)}). Nice work.`
          : `Spending is up ${change.toFixed(0)}% vs last month (${formatRM(
              previous.expenses
            )} → ${formatRM(current.expenses)}).`,
      tone: change <= 0 ? "good" : "warning",
    });
  }

  const top = spendingByCategory(transactions, thisMonth)[0];
  if (top) {
    const share =
      current.expenses > 0
        ? Math.round((top.amount / current.expenses) * 100)
        : 0;
    insights.push({
      title: `Biggest spend: ${top.category}`,
      detail: `${formatRM(top.amount)} on ${top.category} this month — ${share}% of all spending.`,
      tone: "info",
    });
  }

  const biggest = [...transactions]
    .filter((t) => t.type === "Expense")
    .sort((a, b) => b.amount - a.amount)[0];
  if (biggest) {
    insights.push({
      title: "Biggest single expense",
      detail: `${formatRM(biggest.amount)} on ${biggest.category} — “${biggest.note || biggest.category}” on ${biggest.date}.`,
      tone: "info",
    });
  }

  const unpaid = bills.filter((b) => billStatus(b, now) !== "paid");
  const dueSoonTotal = unpaid
    .filter((b) => billStatus(b, now) !== "upcoming")
    .reduce((s, b) => s + b.amount, 0);
  if (unpaid.length > 0) {
    insights.push({
      title: "Bills coming up",
      detail: `${unpaid.length} bill${unpaid.length === 1 ? "" : "s"} still unpaid this month${
        dueSoonTotal > 0
          ? `, including ${formatRM(dueSoonTotal)} due within 3 days or overdue`
          : ""
      }.`,
      tone: dueSoonTotal > 0 ? "warning" : "info",
    });
  }

  const over = budgetProgress(budgets, transactions, thisMonth).filter(
    (b) => b.over
  );
  if (over.length > 0) {
    insights.push({
      title: "Budgets over the limit",
      detail: over
        .map(
          (b) =>
            `${b.category} is ${formatRM(b.spent - b.limit)} over its ${formatRM(
              b.limit
            )} budget`
        )
        .join("; ") + ".",
      tone: "warning",
    });
  } else if (budgets.length > 0) {
    insights.push({
      title: "Budgets on track",
      detail: `All ${budgets.length} budgets are within their limits this month.`,
      tone: "good",
    });
  }

  const invested = investments.reduce((s, i) => s + i.invested, 0);
  const currentValue = investments.reduce((s, i) => s + i.currentValue, 0);
  if (investments.length > 0) {
    const gain = currentValue - invested;
    insights.push({
      title: "Investments",
      detail: `${formatRM(currentValue)} current value on ${formatRM(
        invested
      )} invested — ${gain >= 0 ? "up" : "down"} ${formatRM(Math.abs(gain))} (${(
        (gain / invested) * 100
      ).toFixed(1)}%).`,
      tone: gain >= 0 ? "good" : "warning",
    });
  }

  if (loans.length > 0) {
    const monthly = loans.reduce((s, l) => s + l.monthlyPayment, 0);
    insights.push({
      title: "Loans",
      detail: `${formatRM(
        loans.reduce((s, l) => s + l.balance, 0)
      )} still owed across ${loans.length} loan${loans.length === 1 ? "" : "s"}, at ${formatRM(
        monthly
      )} per month.`,
      tone: "info",
    });
  }

  if (insights.length === 0) {
    insights.push({
      title: "Not enough data yet",
      detail: "Add a few transactions and accounts and Atlas will start spotting patterns for you.",
      tone: "info",
    });
  }

  return insights;
}

/** Suggested monthly budget per category = average of the last 3 months × 1.1, rounded to RM 10. */
export function suggestBudgets(
  transactions: Transaction[]
): { category: string; suggested: number; average: number }[] {
  const now = new Date();
  const months = [0, 1, 2].map((i) =>
    monthKey(new Date(now.getFullYear(), now.getMonth() - i, 1))
  );
  const totals: Record<string, number> = {};
  const seen = new Set<string>();

  months.forEach((key) => {
    spendingByCategory(transactions, key).forEach(({ category, amount }) => {
      totals[category] = (totals[category] ?? 0) + amount;
      seen.add(category);
    });
  });

  return [...seen]
    .map((category) => {
      const average = totals[category] / 3;
      return {
        category,
        average,
        suggested: Math.max(50, Math.ceil((average * 1.1) / 10) * 10),
      };
    })
    .sort((a, b) => b.average - a.average);
}

export interface Affordability {
  verdict: "yes" | "tight" | "no";
  headline: string;
  reasons: string[];
}

/** "Can I afford this?" — checks cash, monthly cashflow and a 3-month emergency buffer. */
export function checkAffordability(
  amount: number,
  data: FinanceSnapshot
): Affordability {
  const { accounts, transactions } = data;
  const cash = accounts.reduce((s, a) => s + a.balance, 0);
  const current = monthlyTotals(transactions, currentMonthKey());
  const monthlyExpenses =
    current.expenses > 0
      ? current.expenses
      : Math.max(
          1,
          transactions
            .filter((t) => t.type === "Expense")
            .reduce((s, t) => s + t.amount, 0)
        );
  const reasons: string[] = [];
  const after = cash - amount;
  const buffer = monthlyExpenses * 3;

  reasons.push(`You have ${formatRM(cash)} in cash across your accounts.`);

  if (after < 0) {
    return {
      verdict: "no",
      headline: "Not right now",
      reasons: [
        ...reasons,
        `This costs ${formatRM(amount)} — ${formatRM(Math.abs(after))} more than your total cash.`,
        "Wait until your next income lands, or split it across months.",
      ],
    };
  }

  if (after < buffer) {
    return {
      verdict: "tight",
      headline: "You can, but it will be tight",
      reasons: [
        ...reasons,
        `After paying, you'd have ${formatRM(after)} left — less than a 3-month emergency buffer of ${formatRM(buffer)}.`,
        "Consider waiting a month or paying it in instalments.",
      ],
    };
  }

  return {
    verdict: "yes",
    headline: "Yes, you can afford this",
    reasons: [
      ...reasons,
      `After paying, you'd still have ${formatRM(after)} left, above your ${formatRM(buffer)} emergency buffer.`,
      current.cashflow >= 0
        ? `Your cashflow this month is positive at ${formatRM(current.cashflow)}.`
        : "Your cashflow this month is negative, so keep an eye on spending after this purchase.",
    ],
  };
}
