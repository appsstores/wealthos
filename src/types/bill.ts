export interface Bill {
  id: string;
  name: string;
  category: string;
  amount: number;
  /** Day of the month the bill is due (1-31). */
  dueDay: number;
  /** Account the bill is paid from. */
  accountId: string;
  /** "YYYY-MM" of the month it was last marked paid, or null. */
  paidMonth: string | null;
  isRecurring: boolean;
}
