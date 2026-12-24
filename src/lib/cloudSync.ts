import type { Account } from "../types/account";
import type { Transaction } from "../types/transaction";
import type { Bill } from "../types/bill";
import type { Investment } from "../types/investment";
import type { Loan } from "../types/loan";
import type { Budget } from "../types/budget";
import type { Goal } from "../types/goal";
import type { RecurringTransaction } from "../types/recurring";
import type { MalaysiaWealthState } from "../types/malaysia";
import { getSupabase } from "./supabase";

/**
 * Cloud sync for WealthOS.
 *
 * Design: one row per user in the `user_data` table (see
 * supabase/schema.sql). The row holds every collection as JSON plus the
 * user's display name. One row keeps sync simple and atomic — a single
 * upsert writes the whole state, so the cloud copy is never half-new.
 *
 * Merge rules (local data is never deleted silently):
 * - First sign-in on a new device: if the cloud has data, the cloud
 *   wins and replaces the local copy. If the cloud is empty and this
 *   device has local data, the local data is uploaded first.
 * - If the device was previously synced by a DIFFERENT user and the
 *   new user's cloud is empty, sync pauses with a conflict instead of
 *   uploading the other person's data. The user chooses what to do.
 * - Every later change is pushed (debounced) — last write wins.
 * - Any fetch/push error leaves the local copy untouched and is
 *   reported through syncStatus/syncError so the user can see it.
 */

export const USER_DATA_TABLE = "user_data";

/** Everything synced to the cloud for one user. */
export interface CloudData {
  displayName: string | null;
  accounts: Account[];
  transactions: Transaction[];
  bills: Bill[];
  investments: Investment[];
  loans: Loan[];
  budgets: Budget[];
  goals: Goal[];
  recurring: RecurringTransaction[];
  isPro?: boolean;
  proSource?: string | null;
  malaysiaWealth?: MalaysiaWealthState;
}

export function emptyCloudData(): CloudData {
  return {
    displayName: null,
    accounts: [],
    transactions: [],
    bills: [],
    investments: [],
    loans: [],
    budgets: [],
    goals: [],
    recurring: [],
  };
}

export function cloudHasData(data: CloudData): boolean {
  // A display name alone is not finance data. Counting it here made an
  // otherwise empty cloud row "win" during initial sync and overwrite
  // accounts and investments that had just been restored on the device.
  return (
    data.accounts.length > 0 ||
    data.transactions.length > 0 ||
    data.bills.length > 0 ||
    data.investments.length > 0 ||
    data.loans.length > 0 ||
    data.budgets.length > 0 ||
    data.goals.length > 0 ||
    data.recurring.length > 0 ||
    Boolean(
      data.malaysiaWealth &&
        (data.malaysiaWealth.epfPersaraan > 0 ||
          data.malaysiaWealth.epfSejahtera > 0 ||
          data.malaysiaWealth.epfFleksibel > 0 ||
          data.malaysiaWealth.asbBalance > 0 ||
          data.malaysiaWealth.asmBalance > 0 ||
          data.malaysiaWealth.tabungHajiBalance > 0 ||
          (data.malaysiaWealth.prsGrowth ?? 0) > 0 ||
          (data.malaysiaWealth.prsConservative ?? 0) > 0)
    )
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function rowToCloudData(row: Record<string, unknown>): CloudData {
  const data = isRecord(row.data) ? row.data : {};
  return {
    displayName:
      typeof data.display_name === "string" ? data.display_name : null,
    accounts: asArray<Account>(data.accounts),
    transactions: asArray<Transaction>(data.transactions),
    bills: asArray<Bill>(data.bills),
    investments: asArray<Investment>(data.investments),
    loans: asArray<Loan>(data.loans),
    budgets: asArray<Budget>(data.budgets),
    goals: asArray<Goal>(data.goals),
    recurring: asArray<RecurringTransaction>(data.recurring),
    isPro: data.is_pro === true,
    proSource: typeof data.pro_source === "string" ? data.pro_source : null,
    malaysiaWealth: isRecord(data.malaysia_wealth)
      ? (data.malaysia_wealth as unknown as MalaysiaWealthState)
      : undefined,
  };
}

/** Fetch the signed-in user's cloud row. Null when there is no row yet. */
export async function fetchCloudData(
  userId: string
): Promise<CloudData | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(USER_DATA_TABLE)
    .select("data")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  return rowToCloudData(data as Record<string, unknown>);
}

/** Upload the whole state for the signed-in user (upsert by user_id). */
export async function pushCloudData(
  userId: string,
  data: CloudData
): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;

  const { error } = await supabase.from(USER_DATA_TABLE).upsert(
    {
      user_id: userId,
      data: {
        display_name: data.displayName,
        accounts: data.accounts,
        transactions: data.transactions,
        bills: data.bills,
        investments: data.investments,
        loans: data.loans,
        budgets: data.budgets,
        goals: data.goals,
        recurring: data.recurring,
        is_pro: Boolean(data.isPro),
        pro_source: data.proSource ?? null,
        malaysia_wealth: data.malaysiaWealth ?? null,
      },
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// Which user last synced on this device (localStorage, never synced).
// Used only to avoid uploading one person's data into another person's
// account when someone else signs in on the same device.
// ---------------------------------------------------------------------------

const SYNC_USER_KEY = "wealthos_sync_user_id";

export function loadSyncUserId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(SYNC_USER_KEY);
}

export function saveSyncUserId(userId: string | null) {
  if (typeof window === "undefined") return;
  if (userId) {
    localStorage.setItem(SYNC_USER_KEY, userId);
  } else {
    localStorage.removeItem(SYNC_USER_KEY);
  }
}
