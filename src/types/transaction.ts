export type TransactionType =
  | "Income"
  | "Expense"
  | "Transfer";

export interface Transaction {
  id: string;

  type: TransactionType;

  accountId: string;

  /** Destination account for transfers. */
  toAccountId?: string;

  category: string;

  amount: number;

  note: string;

  date: string;
}
