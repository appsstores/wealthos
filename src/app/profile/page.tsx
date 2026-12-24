"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Crown,
  Download,
  Upload,
  Lock,
  Eye,
  EyeOff,
  Globe,
  Shield,
} from "lucide-react";
import AppShell from "../../components/AppShell";
import { useAuth } from "../../hooks/useAuth";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import { CURRENCIES, type CurrencyCode } from "../../lib/currency";
import { getSupabase } from "../../lib/supabase";
import {
  clearAllLocalData,
  loadAccounts,
  loadAvatar,
  loadBills,
  loadBudgets,
  loadGoals,
  loadInvestments,
  loadLoans,
  loadMalaysiaWealth,
  loadRecurring,
  loadTransactions,
  loadUserName,
  saveAccounts,
  saveAvatar,
  saveBills,
  saveBudgets,
  saveGoals,
  saveInvestments,
  saveLoans,
  saveMalaysiaWealth,
  saveRecurring,
  saveTransactions,
  saveUserName,
} from "../../lib/storage";
import { downloadTextFile, transactionsToCsv } from "../../lib/export";
import { pushCloudData, saveSyncUserId } from "../../lib/cloudSync";
import { DATA_UPDATED_EVENT } from "../../components/QuickAddModal";
import ProLockCard from "../../components/ProLockCard";

const EMOJIS = [
  "😀", "😎", "🤓", "😊", "🥳", "😴", "🚀", "💰",
  "🏦", "🐯", "🦁", "🐼", "🦊", "🐸", "🌸", "🌈",
  "⭐", "🔥", "💎", "🎯", "🏆", "👑", "💼", "⚽",
];

function initialOf(name: string | null, email: string | null): string {
  const from = (name ?? email ?? "?").trim();
  return from ? from.charAt(0).toUpperCase() : "?";
}

export default function ProfilePage() {
  const router = useRouter();
  const auth = useAuth();
  const {
    currency,
    setCurrency,
    privacyMode,
    togglePrivacyMode,
    hasPin,
    setPin,
    clearPin,
    lockNow,
    isPro,
  } = useAppPreferences();

  const [nameInput, setNameInput] = useState("");
  const [nameMsg, setNameMsg] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [avatarMsg, setAvatarMsg] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);
  const [localAvatar, setLocalAvatar] = useState<{
    emoji: string | null;
    url: string | null;
  }>({ emoji: null, url: null });
  const fileRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLInputElement>(null);

  /* eslint-disable react-hooks/set-state-in-effect -- Sync form fields from
     localStorage/auth after mount. */
  useEffect(() => {
    setLocalAvatar(loadAvatar());
  }, []);

  useEffect(() => {
    if (auth.displayName) setNameInput(auth.displayName);
    else if (!auth.user) setNameInput(loadUserName() ?? "");
  }, [auth.displayName, auth.user]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const signedIn = Boolean(auth.user);
  const avatarUrl = signedIn ? auth.avatarUrl : localAvatar.url;
  const avatarEmoji = signedIn ? auth.avatarEmoji : localAvatar.emoji;
  const displayName = auth.displayName ?? loadUserName();
  const email = auth.user?.email ?? null;

  async function saveName() {
    const name = nameInput.trim();
    if (!name) {
      setNameMsg("Please enter a name.");
      return;
    }
    setSaving(true);
    setNameMsg(null);
    saveUserName(name);
    if (signedIn) {
      const res = await auth.updateProfile({ displayName: name });
      setNameMsg(res.ok ? "Name updated." : (res.message ?? "Could not save."));
    } else {
      setNameMsg("Name saved on this device.");
    }
    setSaving(false);
  }

  async function handleSavePin() {
    const cleaned = pinInput.replace(/\D/g, "");
    if (cleaned.length !== 4) {
      setPinMsg("Please enter exactly 4 digits.");
      return;
    }
    await setPin(cleaned);
    setPinInput("");
    setPinMsg("4-digit PIN lock enabled.");
  }

  function exportFullReportCsv() {
    if (!isPro) {
      router.push("/pro");
      return;
    }
    const accounts = loadAccounts();
    const transactions = loadTransactions();
    const bills = loadBills();
    const investments = loadInvestments();
    const loans = loadLoans();
    const stamp = new Date().toISOString().split("T")[0];

    const sections = [
      "=== WEALTHOS FULL FINANCIAL REPORT ===",
      `Exported,${stamp}`,
      `Currency,${currency}`,
      "",
      "=== ACCOUNTS ===",
      "Bank,Type,Balance",
      ...accounts.map((a) => `"${a.bank}","${a.accountType}",${a.balance.toFixed(2)}`),
      "",
      "=== INVESTMENTS ===",
      "Name,Type,Invested,Current Value",
      ...investments.map((i) => `"${i.name}","${i.type}",${i.invested.toFixed(2)},${i.currentValue.toFixed(2)}`),
      "",
      "=== LOANS ===",
      "Name,Type,Balance,Monthly Payment,Rate %",
      ...loans.map((l) => `"${l.name}","${l.type}",${l.balance.toFixed(2)},${l.monthlyPayment.toFixed(2)},${l.interestRate}`),
      "",
      "=== BILLS ===",
      "Name,Category,Amount,Due Day",
      ...bills.map((b) => `"${b.name}","${b.category}",${b.amount.toFixed(2)},${b.dueDay}`),
      "",
      "=== TRANSACTIONS ===",
      transactionsToCsv(transactions, accounts),
    ].join("\r\n");

    downloadTextFile(`wealthos-full-report-${stamp}.csv`, sections);
    setBackupMsg("Full financial report (.csv) exported.");
  }

  function exportFullBackup() {
    if (!isPro) {
      router.push("/pro");
      return;
    }
    const payload = {
      app: "WealthOS",
      version: 1,
      exportedAt: new Date().toISOString(),
      currency,
      displayName: loadUserName(),
      accounts: loadAccounts(),
      transactions: loadTransactions(),
      bills: loadBills(),
      investments: loadInvestments(),
      loans: loadLoans(),
      budgets: loadBudgets(),
      goals: loadGoals(),
      recurring: loadRecurring(),
      malaysiaWealth: loadMalaysiaWealth(),
    };
    const stamp = new Date().toISOString().split("T")[0];
    downloadTextFile(
      `wealthos-backup-${stamp}.json`,
      JSON.stringify(payload, null, 2),
      "application/json"
    );
    setBackupMsg("Full JSON vault backup downloaded.");
  }

  async function restoreFullBackup(file: File) {
    setBackupMsg(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      if (parsed.app !== "WealthOS") {
        setBackupMsg("This file does not look like a WealthOS backup.");
        return;
      }
      if (Array.isArray(parsed.accounts)) saveAccounts(parsed.accounts);
      if (Array.isArray(parsed.transactions)) saveTransactions(parsed.transactions);
      if (Array.isArray(parsed.bills)) saveBills(parsed.bills);
      if (Array.isArray(parsed.investments)) saveInvestments(parsed.investments);
      if (Array.isArray(parsed.loans)) saveLoans(parsed.loans);
      if (Array.isArray(parsed.budgets)) saveBudgets(parsed.budgets);
      if (Array.isArray(parsed.goals)) saveGoals(parsed.goals);
      if (Array.isArray(parsed.recurring)) saveRecurring(parsed.recurring);
      if (parsed.malaysiaWealth && typeof parsed.malaysiaWealth === "object") {
        saveMalaysiaWealth(parsed.malaysiaWealth as never);
      }
      if (typeof parsed.displayName === "string" && parsed.displayName.trim()) {
        saveUserName(parsed.displayName);
      }
      window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT));

      if (auth.user) {
        try {
          await pushCloudData(auth.user.id, {
            displayName: auth.displayName ?? loadUserName(),
            accounts: loadAccounts(),
            transactions: loadTransactions(),
            bills: loadBills(),
            investments: loadInvestments(),
            loans: loadLoans(),
            budgets: loadBudgets(),
            goals: loadGoals(),
            recurring: loadRecurring(),
            isPro,
            proSource: localStorage.getItem("wealthos_pro_source"),
            malaysiaWealth: loadMalaysiaWealth(),
          });
          saveSyncUserId(auth.user.id);
          setBackupMsg("Backup restored and synced to your account.");
        } catch {
          setBackupMsg(
            "Backup restored on this device, but cloud sync failed. Keep WealthOS open and check your connection before signing out."
          );
        }
      } else {
        setBackupMsg("Backup restored successfully on this device.");
      }
    } catch {
      setBackupMsg("Could not read that backup file. Please choose a valid WealthOS .json backup.");
    }
  }

  async function changePassword() {
    if (newPassword.length < 6) {
      setPasswordMsg("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg("The two passwords do not match.");
      return;
    }
    setSaving(true);
    setPasswordMsg(null);
    const res = await auth.updatePassword(newPassword);
    setPasswordMsg(
      res.ok ? "Password changed." : (res.message ?? "Could not change password.")
    );
    if (res.ok) {
      setNewPassword("");
      setConfirmPassword("");
    }
    setSaving(false);
  }

  async function pickEmoji(emoji: string | null) {
    setAvatarMsg(null);
    if (signedIn) {
      const res = await auth.updateProfile({ avatarEmoji: emoji });
      setAvatarMsg(res.ok ? "Emoji updated." : (res.message ?? "Could not save."));
    } else {
      const next = { emoji, url: localAvatar.url };
      saveAvatar(next);
      setLocalAvatar(next);
      setAvatarMsg("Emoji saved on this device.");
    }
  }

  async function uploadPhoto(file: File) {
    const supabase = getSupabase();
    if (!supabase || !auth.user) {
      setAvatarMsg("Sign in to upload a photo, or check cloud sync is set up.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setAvatarMsg("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarMsg("Please choose a photo smaller than 5 MB.");
      return;
    }
    setUploading(true);
    setAvatarMsg(null);
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${auth.user.id}/avatar-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true, contentType: file.type });
    if (error) {
      setAvatarMsg(`Upload failed: ${error.message}`);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    const res = await auth.updateProfile({ avatarUrl: data.publicUrl });
    setAvatarMsg(
      res.ok
        ? "Photo updated."
        : (res.message ?? "Photo uploaded, but could not save it to your profile.")
    );
    setUploading(false);
  }

  async function removePhoto() {
    setAvatarMsg(null);
    if (signedIn) {
      const res = await auth.updateProfile({ avatarUrl: null });
      setAvatarMsg(res.ok ? "Photo removed." : (res.message ?? "Could not remove."));
    } else {
      const next = { emoji: localAvatar.emoji, url: null };
      saveAvatar(next);
      setLocalAvatar(next);
      setAvatarMsg("Photo removed from this device.");
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-5 p-4 sm:p-6 lg:p-10">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Settings &amp; Profile
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Currency, security lock, backups, and your account.
          </p>
        </div>

        {/* Who you are */}
        <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-800 text-3xl">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{avatarEmoji ?? initialOf(displayName, email)}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-lg font-bold">
                {displayName ?? "Welcome to WealthOS"}
              </p>
              <p className="truncate text-sm text-neutral-400">
                {email ?? "Not signed in"}
              </p>
              <p className="mt-1 text-xs text-emerald-400">
                {signedIn ? "Account syncing active" : "Local only — sign in to sync"}
              </p>
            </div>
          </div>

          {!signedIn && auth.configured ? (
            <Link
              href="/auth"
              className="mt-4 block rounded-xl bg-white px-4 py-2.5 text-center text-sm font-semibold text-black hover:bg-neutral-200"
            >
              Sign in to sync across devices
            </Link>
          ) : null}
        </section>

        {/* WealthOS Pro Status */}
        <section className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-950/30 via-neutral-950 to-emerald-950/30 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                <Crown className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-bold text-white">
                  {isPro ? "WealthOS Pro Lifetime Active" : "WealthOS Free"}
                </h2>
                <p className="text-xs text-neutral-400">
                  {isPro
                    ? "Thank you for supporting WealthOS. All Pro features unlocked."
                    : "One-time lifetime upgrade — no subscriptions, no ads."}
                </p>
              </div>
            </div>
            <Link
              href="/pro"
              className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-black hover:bg-amber-300"
            >
              {isPro ? "View Benefits" : "Explore Pro"}
            </Link>
          </div>
        </section>

        {/* Currency & Privacy Preferences */}
        <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-emerald-400" />
            <h2 className="font-bold">Currency &amp; Privacy</h2>
          </div>

          <div>
            <label
              htmlFor="currency-select"
              className="block text-sm font-medium text-neutral-300"
            >
              Display currency {!isPro && "(Ringgit Malaysia only on Free)"}
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => {
                const next = e.target.value as CurrencyCode;
                if (!isPro && next !== "MYR") {
                  router.push("/pro");
                  return;
                }
                setCurrency(next);
              }}
              className="mt-2 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-3 text-sm text-white focus:border-emerald-500 focus:outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                  {!isPro && c.code !== "MYR" ? " — Pro" : ""}
                </option>
              ))}
            </select>
            {!isPro && (
              <p className="mt-1.5 text-xs text-amber-300/90">
                Free accounts use Malaysian Ringgit (RM).{" "}
                <Link href="/pro" className="font-semibold underline">
                  Unlock Pro
                </Link>{" "}
                for 11 global currencies.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
            <div className="flex items-center gap-3">
              {privacyMode ? (
                <EyeOff className="h-5 w-5 text-emerald-400" />
              ) : (
                <Eye className="h-5 w-5 text-neutral-400" />
              )}
              <div>
                <p className="text-sm font-semibold text-white">
                  Privacy Mode (Hide Balances)
                </p>
                <p className="text-xs text-neutral-400">
                  Mask all monetary amounts in public places.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={togglePrivacyMode}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                privacyMode
                  ? "bg-emerald-500 text-black"
                  : "border border-neutral-700 bg-neutral-800 text-white"
              }`}
            >
              {privacyMode ? "On" : "Off"}
            </button>
          </div>
        </section>

        {/* Security: 4-Digit App PIN Lock */}
        <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-emerald-400" />
            <h2 className="font-bold">App PIN Lock</h2>
          </div>
          <p className="mt-1 text-sm text-neutral-400">
            Require a 4-digit PIN whenever WealthOS opens on this device. Your
            PIN is hashed locally and never leaves your device.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
              placeholder={hasPin ? "Enter new 4-digit PIN" : "Set 4-digit PIN"}
              className="min-w-[180px] flex-1 rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void handleSavePin()}
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              {hasPin ? "Update PIN" : "Enable PIN"}
            </button>
          </div>

          {hasPin && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={lockNow}
                className="rounded-xl border border-neutral-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
              >
                Lock now
              </button>
              <button
                type="button"
                onClick={() => {
                  clearPin();
                  setPinMsg("PIN lock removed.");
                }}
                className="rounded-xl border border-rose-800/70 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-950/40"
              >
                Remove PIN
              </button>
            </div>
          )}

          {pinMsg && <p className="mt-2 text-xs text-emerald-300">{pinMsg}</p>}
        </section>

        {/* Full Report Export & JSON Vault Backup (Pro) */}
        <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-sky-400" />
            <h2 className="font-bold">Full Report &amp; Vault Backup</h2>
          </div>
          <p className="mt-1 text-sm text-neutral-400">
            Export a full financial report (accounts, net worth, investments,
            loans, bills &amp; transactions) or back up and restore your entire
            WealthOS vault.
          </p>
          {isPro ? (
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={exportFullReportCsv}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                <Download className="h-4 w-4" />
                Export Full Report (.csv)
              </button>
              <button
                type="button"
                onClick={exportFullBackup}
                className="inline-flex items-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
              >
                <Download className="h-4 w-4" />
                Export Vault (.json)
              </button>
              <button
                type="button"
                onClick={() => restoreRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
              >
                <Upload className="h-4 w-4" />
                Restore Backup
              </button>
              <input
                ref={restoreRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void restoreFullBackup(file);
                  e.target.value = "";
                }}
              />
            </div>
          ) : (
            <div className="mt-4">
              <ProLockCard
                compact
                title="Full Report & Vault Export is Pro"
                description="Unlock WealthOS Pro (one-time) to export full CSV financial reports and JSON vault backups."
              />
            </div>
          )}
          {backupMsg && (
            <p className="mt-2 text-xs text-sky-300">{backupMsg}</p>
          )}
        </section>

        {/* Display name */}
        <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5">
          <h2 className="font-bold">Display name</h2>
          <p className="mt-1 text-sm text-neutral-400">
            This is the name the app greets you with.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your name"
              className="min-w-0 flex-1 rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white"
            />
            <button
              type="button"
              onClick={() => void saveName()}
              disabled={saving}
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-neutral-200 disabled:opacity-50"
            >
              Save
            </button>
          </div>
          {nameMsg ? (
            <p className="mt-2 text-sm text-neutral-300">{nameMsg}</p>
          ) : null}
        </section>

        {/* Avatar: emoji + photo */}
        <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5">
          <h2 className="font-bold">Avatar</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Pick an emoji or upload a profile photo.
          </p>
          <div className="mt-3 grid grid-cols-8 gap-2">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => void pickEmoji(emoji)}
                aria-label={`Use ${emoji} as avatar`}
                className={`flex h-10 items-center justify-center rounded-lg text-xl ${
                  avatarEmoji === emoji
                    ? "bg-emerald-600"
                    : "bg-neutral-900 hover:bg-neutral-800"
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void pickEmoji(null)}
              className="rounded-xl border border-neutral-700 px-3 py-2 text-xs font-semibold hover:bg-neutral-800"
            >
              Remove emoji
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading || !signedIn}
              className="rounded-xl border border-neutral-700 px-3 py-2 text-xs font-semibold hover:bg-neutral-800 disabled:opacity-50"
            >
              {uploading ? "Uploading…" : "Upload photo"}
            </button>
            {avatarUrl ? (
              <button
                type="button"
                onClick={() => void removePhoto()}
                className="rounded-xl border border-neutral-700 px-3 py-2 text-xs font-semibold hover:bg-neutral-800"
              >
                Remove photo
              </button>
            ) : null}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadPhoto(file);
                e.target.value = "";
              }}
            />
          </div>
          {avatarMsg ? (
            <p className="mt-2 text-sm text-neutral-300">{avatarMsg}</p>
          ) : null}
        </section>

        {/* Change password */}
        {signedIn ? (
          <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5">
            <h2 className="font-bold">Change password</h2>
            <p className="mt-1 text-sm text-neutral-400">
              Signed in as {email}. Use at least 6 characters.
            </p>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              autoComplete="new-password"
              className="mt-3 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
              className="mt-2 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white"
            />
            <button
              type="button"
              onClick={() => void changePassword()}
              disabled={saving}
              className="mt-3 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-neutral-200 disabled:opacity-50"
            >
              Change password
            </button>
            {passwordMsg ? (
              <p className="mt-2 text-sm text-neutral-300">{passwordMsg}</p>
            ) : null}
          </section>
        ) : null}

        {/* Log out */}
        {signedIn ? (
          <button
            type="button"
            onClick={() => {
              void auth.signOut().then(() => router.push("/"));
            }}
            className="w-full rounded-xl border border-neutral-700 px-4 py-3 text-sm font-semibold hover:bg-neutral-900"
          >
            Log out
          </button>
        ) : null}

        {/* Delete account & data — ALWAYS visible for Google Play compliance */}
        <section className="rounded-2xl border border-rose-900/70 bg-rose-950/20 p-5">
          <h2 className="font-bold text-rose-300">
            {signedIn ? "Delete my account" : "Delete account & local data"}
          </h2>
          {signedIn ? (
            <>
              <p className="mt-1 text-sm text-neutral-400">
                Permanently deletes your account, your synced cloud data and all
                data on this device. This cannot be undone.
              </p>
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="mt-3 rounded-xl border border-rose-700 px-4 py-2 text-sm font-semibold text-rose-300 hover:bg-rose-950"
                >
                  Delete my account
                </button>
              ) : (
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setSaving(true);
                      void auth.deleteAccount().then((result) => {
                        setSaving(false);
                        if (result.ok) {
                          clearAllLocalData();
                          window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT));
                          router.push("/");
                        } else {
                          setDeleteMsg(
                            result.message ?? "Could not delete your account."
                          );
                        }
                      });
                    }}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                  >
                    Yes, delete everything
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-xl border border-neutral-600 px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                  >
                    Keep my account
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="mt-1 text-sm text-neutral-400">
                Clear all accounts, transactions, bills, budgets and settings
                stored on this device. To delete a synced cloud account, sign in
                first and tap &ldquo;Delete my account&rdquo;.
              </p>
              {!confirmDelete ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="rounded-xl border border-rose-700 px-4 py-2 text-sm font-semibold text-rose-300 hover:bg-rose-950"
                  >
                    Delete all local data
                  </button>
                  {auth.configured && (
                    <Link
                      href="/auth"
                      className="rounded-xl border border-neutral-700 px-4 py-2 text-sm font-semibold text-neutral-200 hover:bg-neutral-800"
                    >
                      Sign in to delete cloud account
                    </Link>
                  )}
                </div>
              ) : (
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      clearAllLocalData();
                      window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT));
                      setConfirmDelete(false);
                      router.push("/");
                    }}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500"
                  >
                    Yes, wipe all local data
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-xl border border-neutral-600 px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </>
          )}
          {deleteMsg ? (
            <p className="mt-2 text-sm text-rose-300">{deleteMsg}</p>
          ) : null}
        </section>

        {/* Legal links */}
        <div className="flex items-center justify-center gap-4 pt-2 text-xs text-neutral-500">
          <Link href="/privacy" className="underline hover:text-white">
            Privacy Policy
          </Link>
          <span>·</span>
          <Link href="/terms" className="underline hover:text-white">
            Terms of Service
          </Link>
          <span>·</span>
          <Link href="/pro" className="underline hover:text-amber-300">
            WealthOS Pro
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
