export interface Account {
  id: string;
  bank: string;
  accountType: string;
  /** For regular accounts: cash available. For Credit Card: current statement/owed balance. */
  balance: number;
  /** Credit card credit limit (optional, used when accountType === "Credit Card"). */
  creditLimit?: number;
  /** Day of month statement closes (1-31). */
  statementDay?: number;
  /** Day of month credit card payment is due (1-31). */
  dueDay?: number;
}
