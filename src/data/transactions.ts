import { Transaction } from "../types/transaction";

export const defaultTransactions: Transaction[] = [
  {
    id: crypto.randomUUID(),
    type: "Income",
    accountId: "maybank-savings",
    category: "Salary",
    amount: 4500,
    note: "Monthly Salary",
    date: "2026-07-01",
  },
  {
    id: crypto.randomUUID(),
    type: "Expense",
    accountId: "maybank-savings",
    category: "Food",
    amount: 28.5,
    note: "Lunch",
    date: "2026-07-03",
  },
  {
    id: crypto.randomUUID(),
    type: "Expense",
    accountId: "tng-ewallet",
    category: "Shopping",
    amount: 129.9,
    note: "Shopee",
    date: "2026-07-05",
  },
  {
    id: crypto.randomUUID(),
    type: "Expense",
    accountId: "cimb-current",
    category: "Entertainment",
    amount: 55,
    note: "Netflix",
    date: "2026-07-08",
  },
];