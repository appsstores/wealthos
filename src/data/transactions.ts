import { Transaction } from "../types/transaction";

// Fixed ids (not crypto.randomUUID()) so the seed data is stable
// across server renders and reloads.
export const defaultTransactions: Transaction[] = [
  {
    id: "tx-salary-1",
    type: "Income",
    accountId: "maybank-savings",
    category: "Salary",
    amount: 4500,
    note: "Monthly Salary",
    date: "2026-07-01",
  },
  {
    id: "tx-food-1",
    type: "Expense",
    accountId: "maybank-savings",
    category: "Food",
    amount: 28.5,
    note: "Lunch",
    date: "2026-07-03",
  },
  {
    id: "tx-shopping-1",
    type: "Expense",
    accountId: "tng-ewallet",
    category: "Shopping",
    amount: 129.9,
    note: "Shopee",
    date: "2026-07-05",
  },
  {
    id: "tx-entertainment-1",
    type: "Expense",
    accountId: "cimb-current",
    category: "Entertainment",
    amount: 55,
    note: "Netflix",
    date: "2026-07-08",
  },
];
