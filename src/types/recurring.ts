import type { TransactionType } from "./transaction";

export type RecurringFrequency = "weekly" | "monthly";

/**
 * A rule that posts the same income / expense / transfer on a schedule.
 * `nextDueDate` is the next date (YYYY-MM-DD) a transaction should be
 * posted; it advances by one period each time a posting happens, so a
 * rule that was missed while the app was closed catches up (capped —
 * see lib/recurring.ts) instead of posting forever.
 */
export interface RecurringTransaction {
  id: string;
  type: TransactionType;
  accountId: string;
  /** Destination account for transfers. */
  toAccountId?: string;
  category: string;
  amount: number;
  note: string;
  frequency: RecurringFrequency;
  /** First due date (YYYY-MM-DD); also the anchor for monthly day. */
  startDate: string;
  /** Next date a transaction should be posted (YYYY-MM-DD). */
  nextDueDate: string;
  /** Paused rules never post automatically (manual "Post now" still works). */
  active: boolean;
}
