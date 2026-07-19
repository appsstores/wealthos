import { Account } from "../types/account";
import { Transaction } from "../types/transaction";
import { defaultAccounts } from "../data/accounts";
import { defaultTransactions } from "../data/transactions";

const ACCOUNTS_KEY = "wealthos_accounts";
const TRANSACTIONS_KEY = "wealthos_transactions";

export function loadAccounts(): Account[] {
  if (typeof window === "undefined") {
    return defaultAccounts;
  }

  const saved = localStorage.getItem(ACCOUNTS_KEY);

  if (!saved) {
    return defaultAccounts;
  }

  try {
    const parsed = JSON.parse(saved);

    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }

    return defaultAccounts;
  } catch {
    return defaultAccounts;
  }
}

export function saveAccounts(accounts: Account[]) {
  if (typeof window === "undefined") return;

  console.log("Saving accounts:", accounts);
  console.trace("saveAccounts called from:");

  localStorage.setItem(
    ACCOUNTS_KEY,
    JSON.stringify(accounts)
  );
}

export function loadTransactions(): Transaction[] {
  if (typeof window === "undefined") {
    return defaultTransactions;
  }

  const saved = localStorage.getItem(TRANSACTIONS_KEY);

  if (!saved) {
    return defaultTransactions;
  }

  try {
    const parsed = JSON.parse(saved);

    if (Array.isArray(parsed)) {
      return parsed;
    }

    return defaultTransactions;
  } catch {
    return defaultTransactions;
  }
}

export function saveTransactions(
  transactions: Transaction[]
) {
  if (typeof window === "undefined") return;

  localStorage.setItem(
    TRANSACTIONS_KEY,
    JSON.stringify(transactions)
  );
}