export type TransactionType =
  | "Income"
  | "Expense"
  | "Transfer";

export interface Transaction {
  id: string;

  type: TransactionType;

  accountId: string;

  category: string;

  amount: number;

  note: string;

  date: string;
}