import type { Bill } from "../types/bill";
import type { Budget } from "../types/budget";
import type { Transaction } from "../types/transaction";
import {
  billStatus,
  budgetProgress,
  currentMonthKey,
  daysUntilDue,
  formatRM,
} from "./finance";

export interface SmartAlert {
  id: string;
  severity: "danger" | "warning";
  title: string;
  body: string;
  href: string;
}

/**
 * Compute live Bill Due (<=3 days or overdue) and Budget (80% / 100%) alerts.
 */
export function computeSmartAlerts(
  bills: Bill[],
  budgets: Budget[],
  transactions: Transaction[],
  today: Date = new Date()
): SmartAlert[] {
  const alerts: SmartAlert[] = [];

  for (const bill of bills) {
    const status = billStatus(bill, today);
    const days = daysUntilDue(bill, today);
    if (status === "overdue") {
      alerts.push({
        id: `bill-overdue-${bill.id}`,
        severity: "danger",
        title: `${bill.name} is overdue`,
        body: `${formatRM(bill.amount)} was due ${Math.abs(days)}d ago.`,
        href: "/bills",
      });
    } else if (status === "due-soon") {
      alerts.push({
        id: `bill-soon-${bill.id}`,
        severity: "warning",
        title: `${bill.name} due ${days === 0 ? "today" : `in ${days}d`}`,
        body: `${formatRM(bill.amount)} upcoming on day ${bill.dueDay}.`,
        href: "/bills",
      });
    }
  }

  const progress = budgetProgress(budgets, transactions, currentMonthKey());
  for (const b of progress) {
    if (b.over) {
      alerts.push({
        id: `budget-over-${b.id}`,
        severity: "danger",
        title: `${b.category} budget exceeded`,
        body: `Spent ${formatRM(b.spent)} of ${formatRM(b.limit)} (${Math.round(
          (b.spent / Math.max(1, b.limit)) * 100
        )}%).`,
        href: "/plan",
      });
    } else if (b.percent >= 80) {
      alerts.push({
        id: `budget-80-${b.id}`,
        severity: "warning",
        title: `${b.category} at ${Math.round(b.percent)}% of budget`,
        body: `${formatRM(b.remaining)} left for the rest of the month.`,
        href: "/plan",
      });
    }
  }

  return alerts;
}
