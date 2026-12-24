"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Transaction } from "../types/transaction";
import { Bill } from "../types/bill";
import { Loan } from "../types/loan";
import { RecurringTransaction } from "../types/recurring";
import {
  applyTransactionEffect,
  loadAccounts,
  loadBills,
  loadBudgets,
  loadGoals,
  loadInvestments,
  loadMalaysiaWealth,
  loadLoans,
  loadRecurring,
  loadTransactions,
  loadUserName,
  saveAccounts,
  saveBills,
  saveBudgets,
  saveGoals,
  saveInvestments,
  saveLoans,
  saveMalaysiaWealth,
  saveRecurring,
  saveTransactions,
  saveUserName,
} from "../lib/storage";
import {
  advanceDueDate,
  processDueRecurring,
  todayKey,
  transactionForRule,
} from "../lib/recurring";
import {
  cloudHasData,
  fetchCloudData,
  loadSyncUserId,
  pushCloudData,
  saveSyncUserId,
  type CloudData,
} from "../lib/cloudSync";
import { useAuth, type UseAuth } from "./useAuth";
import { useAppPreferences } from "../context/AppPreferencesContext";
import { currentMonthKey } from "../lib/finance";

/**
 * One hook for all of WealthOS's data. Each collection is loaded from
 * localStorage once on mount and saved back on every change, so data
 * survives a refresh. Transaction changes also move account balances.
 *
 * When the user is signed in (Supabase configured + session), the same
 * data also syncs to the cloud: the cloud copy is fetched on sign-in
 * and every change is pushed (debounced). Local storage is always the
 * source of truth on this device — a failed sync never deletes or
 * overwrites local data, it only reports an error.
 */
export function useCollection<T>(
  load: () => T[],
  save: (items: T[]) => void
) {
  const [items, setItems] = useState<T[]>([]);
  // Only save after the first load has landed — otherwise the empty
  // initial state would overwrite the user's saved data on mount.
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Hydrating from localStorage after mount is the intended use of
    // this effect: the server render has no access to stored data.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(load());
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    save(items);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, hydrated]);

  return [items, setItems] as const;
}

export type SyncStatus =
  | "local" // not signed in, or cloud not configured — data on this device only
  | "syncing" // an initial fetch or a push is in flight
  | "synced" // cloud copy matches this device
  | "error" // last sync failed; local data untouched, see syncError
  | "conflict"; // another user synced on this device before; waiting for a choice

export function useFinance() {
  const auth: UseAuth = useAuth();
  // Subscribe so every page using useFinance re-renders immediately when
  // Currency, Privacy Mode, or Pro entitlement changes.
  const { isPro, setCloudProStatus } = useAppPreferences();

  // Developer owner account automatically receives Pro while signed in;
  // signing out returns cleanly to Free mode for testing.
  useEffect(() => {
    const email = auth.user?.email?.toLowerCase();
    if (email === "appsstores2020@gmail.com") {
      setCloudProStatus(true);
    } else if (!auth.user) {
      setCloudProStatus(false);
    }
  }, [auth.user, setCloudProStatus]);
  const [accounts, setAccounts] = useCollection(loadAccounts, saveAccounts);
  const [transactions, setTransactions] = useCollection(
    loadTransactions,
    saveTransactions
  );
  const [bills, setBills] = useCollection(loadBills, saveBills);
  const [investments, setInvestments] = useCollection(
    loadInvestments,
    saveInvestments
  );
  const [loans, setLoans] = useCollection(loadLoans, saveLoans);
  const [budgets, setBudgets] = useCollection(loadBudgets, saveBudgets);
  const [goals, setGoals] = useCollection(loadGoals, saveGoals);
  const [recurring, setRecurring] = useCollection(
    loadRecurring,
    saveRecurring
  );

  // ---- Cloud sync state -------------------------------------------------
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [initialSyncDone, setInitialSyncDone] = useState(false);
  // User id the initial sync ran for; reset when the signed-in user changes.
  const initialSyncForRef = useRef<string | null>(null);
  // JSON of the state last written to / read from the cloud. The push
  // effect skips when nothing changed, and applying cloud data updates
  // this so it is not immediately pushed back.
  const lastSyncedJsonRef = useRef<string | null>(null);
  const [collectionsReady, setCollectionsReady] = useState(false);

  // Runs after the useCollection load effects above (same commit), so
  // by the time this is true the collections hold the local data.
  useEffect(() => {
    // Intentional set-state-in-effect: hydrating from localStorage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollectionsReady(true);
  }, []);

  // Stay in sync when Quick-Add or Vault Restore writes directly to localStorage.
  useEffect(() => {
    const refreshFromStorage = () => {
      setAccounts(loadAccounts());
      setTransactions(loadTransactions());
      setBills(loadBills());
      setInvestments(loadInvestments());
      setLoans(loadLoans());
      setBudgets(loadBudgets());
      setGoals(loadGoals());
      setRecurring(loadRecurring());
    };
    window.addEventListener("wealthos:data-updated", refreshFromStorage);
    return () => {
      window.removeEventListener("wealthos:data-updated", refreshFromStorage);
    };
  }, [
    setAccounts,
    setTransactions,
    setBills,
    setInvestments,
    setLoans,
    setBudgets,
    setGoals,
    setRecurring,
  ]);

  // Current state as one snapshot, for the sync effects below.
  const currentSnapshot = useCallback((): CloudData => {
    return {
      displayName: auth.displayName ?? loadUserName(),
      accounts,
      transactions,
      bills,
      investments,
      loans,
      budgets,
      goals,
      recurring,
      isPro,
      proSource:
        typeof window !== "undefined"
          ? localStorage.getItem("wealthos_pro_source")
          : null,
      malaysiaWealth: loadMalaysiaWealth(),
    };
  }, [auth.displayName, accounts, transactions, bills, investments, loans, budgets, goals, recurring, isPro]);

  const applyCloudData = useCallback((cloud: CloudData) => {
    setAccounts(cloud.accounts);
    setTransactions(cloud.transactions);
    setBills(cloud.bills);
    setInvestments(cloud.investments);
    setLoans(cloud.loans);
    setBudgets(cloud.budgets);
    setGoals(cloud.goals);
    setRecurring(cloud.recurring);
    if (cloud.malaysiaWealth) {
      saveMalaysiaWealth(cloud.malaysiaWealth);
      window.dispatchEvent(new CustomEvent("wealthos:data-updated"));
    }
    if (cloud.isPro) setCloudProStatus(true);
    if (cloud.displayName) saveUserName(cloud.displayName);
    lastSyncedJsonRef.current = JSON.stringify(cloud);
  }, [
    setAccounts,
    setTransactions,
    setBills,
    setInvestments,
    setLoans,
    setBudgets,
    setGoals,
    setRecurring,
    setCloudProStatus,
  ]);

  // ---- Initial sync: runs once per sign-in, after collections load -----
  useEffect(() => {
    if (!collectionsReady || auth.loading) return;
    if (!auth.configured || !auth.user) {
      // Syncing React state with the external auth session (effect's job).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSyncStatus("local");
      setSyncError(null);
      setInitialSyncDone(false);
      initialSyncForRef.current = null;
      return;
    }

    const userId = auth.user.id;
    if (initialSyncForRef.current === userId) return;
    initialSyncForRef.current = userId;

    let cancelled = false;
    setSyncStatus("syncing");
    setSyncError(null);

    (async () => {
      try {
        const cloud = await fetchCloudData(userId);
        if (cancelled) return;

        const local = currentSnapshot();

        if (cloud && cloudHasData(cloud)) {
          // Cloud wins on first sign-in on a new device.
          applyCloudData(cloud);
          saveSyncUserId(userId);
          setSyncStatus("synced");
        } else {
          // Cloud is empty (or no row yet).
          const previousUser = loadSyncUserId();
          if (previousUser && previousUser !== userId) {
            // This device was synced by a different user before.
            // Do NOT upload their data into this account — wait for
            // the user to choose (see resolveSyncConflict).
            setSyncStatus("conflict");
          } else {
            await pushCloudData(userId, local);
            if (cancelled) return;
            lastSyncedJsonRef.current = JSON.stringify(local);
            saveSyncUserId(userId);
            setSyncStatus("synced");
          }
        }
      } catch (err) {
        if (cancelled) return;
        // Local data is untouched — only the status reports the failure.
        setSyncStatus("error");
        setSyncError(
          err instanceof Error ? err.message : "Cloud sync failed."
        );
      } finally {
        if (!cancelled) setInitialSyncDone(true);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionsReady, auth.loading, auth.user?.id, auth.configured]);

  // ---- Ongoing sync: push every change (debounced) ----------------------
  useEffect(() => {
    if (
      !collectionsReady ||
      !initialSyncDone ||
      !auth.configured ||
      !auth.user ||
      syncStatus === "conflict"
    ) {
      return;
    }

    const snapshot = currentSnapshot();
    const json = JSON.stringify(snapshot);
    if (json === lastSyncedJsonRef.current) return;

    const userId = auth.user.id;
    setSyncStatus("syncing");
    const timer = setTimeout(() => {
      pushCloudData(userId, snapshot)
        .then(() => {
          lastSyncedJsonRef.current = json;
          setSyncStatus("synced");
          setSyncError(null);
        })
        .catch((err: unknown) => {
          // Local data is untouched — only the status reports it.
          setSyncStatus("error");
          setSyncError(
            err instanceof Error ? err.message : "Cloud sync failed."
          );
        });
    }, 1500);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    collectionsReady,
    initialSyncDone,
    auth.configured,
    auth.user?.id,
    syncStatus,
    accounts,
    transactions,
    bills,
    investments,
    loans,
    budgets,
    goals,
    recurring,
  ]);

  /**
   * Resolve a "conflict" sync state (device was synced by another user).
   * - "upload": upload this device's data into the signed-in account.
   * - "fresh": clear this device's data and start from the (empty) cloud.
   * Local data is only cleared when the user explicitly chooses "fresh".
   */
  const resolveSyncConflict = useCallback(
    async (choice: "upload" | "fresh"): Promise<void> => {
      const user = auth.user;
      if (!user || syncStatus !== "conflict") return;

      setSyncStatus("syncing");
      try {
        if (choice === "upload") {
          const local = currentSnapshot();
          await pushCloudData(user.id, local);
          lastSyncedJsonRef.current = JSON.stringify(local);
        } else {
          const empty: CloudData = {
            displayName: auth.displayName ?? loadUserName(),
            accounts: [],
            transactions: [],
            bills: [],
            investments: [],
            loans: [],
            budgets: [],
            goals: [],
            recurring: [],
          };
          applyCloudData(empty);
          await pushCloudData(user.id, empty);
          lastSyncedJsonRef.current = JSON.stringify(empty);
        }
        saveSyncUserId(user.id);
        setSyncStatus("synced");
        setSyncError(null);
      } catch (err) {
        setSyncStatus("error");
        setSyncError(
          err instanceof Error ? err.message : "Cloud sync failed."
        );
      }
    },
    [auth.user, auth.displayName, syncStatus, applyCloudData, currentSnapshot]
  );

  // ---- Recurring transactions: post anything due, once per session ----
  // Runs only after the initial cloud sync (or immediately when there is
  // no signed-in user), so a cloud copy never gets overwritten by local
  // due postings before it has been fetched. The ref guard means a
  // re-render never posts the same due date twice.
  const recurringProcessedRef = useRef(false);
  useEffect(() => {
    if (recurringProcessedRef.current) return;
    if (!collectionsReady || auth.loading) return;
    if (auth.configured && auth.user && !initialSyncDone) return;
    if (syncStatus === "conflict") return;

    recurringProcessedRef.current = true;
    const result = processDueRecurring(recurring, transactions, accounts);
    if (result.postedCount === 0) return;
    setTransactions(result.transactions);
    setAccounts(result.accounts);
    setRecurring(result.rules);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionsReady, auth.loading, auth.configured, auth.user?.id, initialSyncDone, syncStatus]);

  const addTransaction = useCallback(
    (transaction: Transaction) => {
      setTransactions((prev) => [transaction, ...prev]);
      setAccounts((prev) => applyTransactionEffect(prev, transaction, 1));
    },
    [setAccounts, setTransactions]
  );

  /** Post one recurring rule now (today) and advance its next due date. */
  const postRecurringNow = useCallback(
    (rule: RecurringTransaction) => {
      const today = todayKey();
      addTransaction(transactionForRule(rule, today));
      setRecurring((prev) =>
        prev.map((r) =>
          r.id === rule.id
            ? { ...r, nextDueDate: advanceDueDate(rule.nextDueDate <= today ? today : rule.nextDueDate, rule.frequency) }
            : r
        )
      );
    },
    [addTransaction, setRecurring]
  );

  const updateTransaction = useCallback(
    (oldTransaction: Transaction, next: Transaction) => {
      setTransactions((prev) =>
        prev.map((t) => (t.id === next.id ? next : t))
      );
      setAccounts((prev) =>
        applyTransactionEffect(
          applyTransactionEffect(prev, oldTransaction, -1),
          next,
          1
        )
      );
    },
    [setAccounts, setTransactions]
  );

  const deleteTransaction = useCallback(
    (transaction: Transaction) => {
      setTransactions((prev) => prev.filter((t) => t.id !== transaction.id));
      setAccounts((prev) =>
        applyTransactionEffect(prev, transaction, -1)
      );
    },
    [setAccounts, setTransactions]
  );

  /** Mark a bill paid: records the expense and deducts it from the account. */
  const markBillPaid = useCallback(
    (bill: Bill) => {
      const month = currentMonthKey();
      const expense: Transaction = {
        id: crypto.randomUUID(),
        type: "Expense",
        accountId: bill.accountId,
        category: bill.category,
        amount: bill.amount,
        note: bill.name,
        date: new Date().toISOString().split("T")[0],
      };
      setBills((prev) =>
        prev.map((b) => (b.id === bill.id ? { ...b, paidMonth: month } : b))
      );
      addTransaction(expense);
    },
    [addTransaction, setBills]
  );

  /** Record a loan payment: reduces the loan balance and posts the expense. */
  const recordLoanPayment = useCallback(
    (loan: Loan, accountId: string, amount?: number) => {
      const payment = amount ?? loan.monthlyPayment;
      const expense: Transaction = {
        id: crypto.randomUUID(),
        type: "Expense",
        accountId,
        category: "Bills",
        amount: payment,
        note: `Loan payment — ${loan.name}`,
        date: new Date().toISOString().split("T")[0],
      };
      setLoans((prev) =>
        prev.map((l) =>
          l.id === loan.id
            ? { ...l, balance: Math.max(0, l.balance - payment) }
            : l
        )
      );
      addTransaction(expense);
    },
    [addTransaction, setLoans]
  );

  return {
    accounts,
    setAccounts,
    transactions,
    setTransactions,
    bills,
    setBills,
    investments,
    setInvestments,
    loans,
    setLoans,
    budgets,
    setBudgets,
    goals,
    setGoals,
    recurring,
    setRecurring,
    postRecurringNow,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    markBillPaid,
    recordLoanPayment,
    // Auth + cloud sync
    auth,
    syncStatus,
    syncError,
    /** True when the device's data belongs to a different signed-in user. */
    syncConflict: syncStatus === "conflict",
    resolveSyncConflict,
  };
}
