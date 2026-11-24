import { Account } from "../types/account";
import { Transaction } from "../types/transaction";
import { Bill } from "../types/bill";
import { Investment } from "../types/investment";
import { Loan } from "../types/loan";
import { Budget } from "../types/budget";
import { Goal } from "../types/goal";
import { RecurringTransaction } from "../types/recurring";
import {
  type CustomCategories,
  type MalaysiaWealthState,
  defaultMalaysiaWealth,
} from "../types/malaysia";

const ACCOUNTS_KEY = "wealthos_accounts";
const TRANSACTIONS_KEY = "wealthos_transactions";
const RECURRING_KEY = "wealthos_recurring";
const BILLS_KEY = "wealthos_bills";
const INVESTMENTS_KEY = "wealthos_investments";
const LOANS_KEY = "wealthos_loans";
const BUDGETS_KEY = "wealthos_budgets";
const GOALS_KEY = "wealthos_goals";
const USER_NAME_KEY = "wealthos_user_name";
const AVATAR_KEY = "wealthos_avatar";
const CUSTOM_CATEGORIES_KEY = "wealthos_custom_categories";
const MALAYSIA_WEALTH_KEY = "wealthos_malaysia_wealth";

export function loadCustomCategories(): CustomCategories {
  if (typeof window === "undefined") return { expense: [], income: [] };
  try {
    const parsed = JSON.parse(
      localStorage.getItem(CUSTOM_CATEGORIES_KEY) ?? "null"
    );
    if (parsed && typeof parsed === "object") {
      return {
        expense: Array.isArray(parsed.expense)
          ? parsed.expense.filter((x: unknown): x is string => typeof x === "string")
          : [],
        income: Array.isArray(parsed.income)
          ? parsed.income.filter((x: unknown): x is string => typeof x === "string")
          : [],
      };
    }
  } catch {
    // Ignore corrupt JSON
  }
  return { expense: [], income: [] };
}

export function saveCustomCategories(cats: CustomCategories) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(cats));
}

export function loadMalaysiaWealth(): MalaysiaWealthState {
  if (typeof window === "undefined") return defaultMalaysiaWealth();
  try {
    const parsed = JSON.parse(
      localStorage.getItem(MALAYSIA_WEALTH_KEY) ?? "null"
    );
    if (parsed && typeof parsed === "object") {
      return { ...defaultMalaysiaWealth(), ...parsed };
    }
  } catch {
    // Ignore corrupt JSON
  }
  return defaultMalaysiaWealth();
}

export function saveMalaysiaWealth(state: MalaysiaWealthState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(MALAYSIA_WEALTH_KEY, JSON.stringify(state));
}

/** Local avatar fallback ({ emoji, url }) for local-only mode. */
export function loadAvatar(): { emoji: string | null; url: string | null } {
  if (typeof window === "undefined") return { emoji: null, url: null };
  try {
    const parsed = JSON.parse(localStorage.getItem(AVATAR_KEY) ?? "null");
    if (parsed && typeof parsed === "object") {
      return {
        emoji: typeof parsed.emoji === "string" ? parsed.emoji : null,
        url: typeof parsed.url === "string" ? parsed.url : null,
      };
    }
  } catch {
    // Corrupt value — treat as no avatar.
  }
  return { emoji: null, url: null };
}

export function saveAvatar(avatar: {
  emoji: string | null;
  url: string | null;
}) {
  if (typeof window === "undefined") return;
  localStorage.setItem(AVATAR_KEY, JSON.stringify(avatar));
}

/** The user's own name, asked once on first run. Null when not set yet. */
export function loadUserName(): string | null {
  if (typeof window === "undefined") return null;
  const saved = localStorage.getItem(USER_NAME_KEY);
  return saved && saved.trim() ? saved.trim() : null;
}

export function saveUserName(name: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_NAME_KEY, name.trim());
}

/** Remove every WealthOS key from this device (used by account deletion). */
export function clearAllLocalData() {
  if (typeof window === "undefined") return;
  for (const key of [
    ACCOUNTS_KEY,
    TRANSACTIONS_KEY,
    BILLS_KEY,
    INVESTMENTS_KEY,
    LOANS_KEY,
    BUDGETS_KEY,
    GOALS_KEY,
    RECURRING_KEY,
    USER_NAME_KEY,
    AVATAR_KEY,
    CUSTOM_CATEGORIES_KEY,
    MALAYSIA_WEALTH_KEY,
    "wealthos_sync_user_id",
  ]) {
    localStorage.removeItem(key);
  }
}

function loadCollection<T>(key: string, fallback: T[]): T[] {
  if (typeof window === "undefined") {
    return fallback;
  }

  const saved = localStorage.getItem(key);

  if (!saved) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return parsed as T[];
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function saveCollection<T>(key: string, items: T[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(items));
}

export function loadAccounts(): Account[] {
  return loadCollection(ACCOUNTS_KEY, []);
}

export function saveAccounts(accounts: Account[]) {
  saveCollection(ACCOUNTS_KEY, accounts);
}

export function loadTransactions(): Transaction[] {
  return loadCollection(TRANSACTIONS_KEY, []);
}

export function saveTransactions(transactions: Transaction[]) {
  saveCollection(TRANSACTIONS_KEY, transactions);
}

export function loadRecurring(): RecurringTransaction[] {
  return loadCollection(RECURRING_KEY, []);
}

export function saveRecurring(rules: RecurringTransaction[]) {
  saveCollection(RECURRING_KEY, rules);
}

export function loadBills(): Bill[] {
  return loadCollection(BILLS_KEY, []);
}

export function saveBills(bills: Bill[]) {
  saveCollection(BILLS_KEY, bills);
}

export function loadInvestments(): Investment[] {
  return loadCollection(INVESTMENTS_KEY, []);
}

export function saveInvestments(investments: Investment[]) {
  saveCollection(INVESTMENTS_KEY, investments);
}

export function loadLoans(): Loan[] {
  return loadCollection(LOANS_KEY, []);
}

export function saveLoans(loans: Loan[]) {
  saveCollection(LOANS_KEY, loans);
}

export function loadBudgets(): Budget[] {
  return loadCollection(BUDGETS_KEY, []);
}

export function saveBudgets(budgets: Budget[]) {
  saveCollection(BUDGETS_KEY, budgets);
}

export function loadGoals(): Goal[] {
  return loadCollection(GOALS_KEY, []);
}

export function saveGoals(goals: Goal[]) {
  saveCollection(GOALS_KEY, goals);
}

/**
 * Apply one transaction to account balances.
 * `direction` 1 applies it, -1 reverses it (for edits/deletes).
 *
 * Credit Card semantics:
 * - Balance represents amount OWED on the card.
 * - Expense on a Credit Card INCREASES owed balance (+delta).
 * - Income/Refund to a Credit Card DECREASES owed balance (-delta).
 * - Transfer INTO a Credit Card (paying off the card) DECREASES owed balance (-delta).
 */
export function applyTransactionEffect(
  accounts: Account[],
  transaction: Transaction,
  direction: 1 | -1 = 1
): Account[] {
  const delta = direction * transaction.amount;

  return accounts.map((account) => {
    const isCard = account.accountType === "Credit Card";

    if (transaction.type === "Income" && account.id === transaction.accountId) {
      return {
        ...account,
        balance: isCard
          ? Math.max(0, account.balance - delta)
          : account.balance + delta,
      };
    }

    if (transaction.type === "Expense" && account.id === transaction.accountId) {
      return {
        ...account,
        balance: isCard ? account.balance + delta : account.balance - delta,
      };
    }

    if (transaction.type === "Transfer") {
      if (account.id === transaction.accountId) {
        return {
          ...account,
          balance: isCard ? account.balance + delta : account.balance - delta,
        };
      }

      if (
        transaction.toAccountId &&
        account.id === transaction.toAccountId
      ) {
        return {
          ...account,
          balance: isCard
            ? Math.max(0, account.balance - delta)
            : account.balance + delta,
        };
      }
    }

    return account;
  });
}
