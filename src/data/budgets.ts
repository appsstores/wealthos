import { Budget } from "../types/budget";

/** Starter monthly budgets — editable and deletable in the app. */
export const defaultBudgets: Budget[] = [
  { id: "budget-food", category: "Food", limit: 800 },
  { id: "budget-transport", category: "Transport", limit: 300 },
  { id: "budget-shopping", category: "Shopping", limit: 400 },
  { id: "budget-entertainment", category: "Entertainment", limit: 200 },
];
