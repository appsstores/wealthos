"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { X, Check, Wallet, Sparkles, Plus, Tag, Camera, Loader2 } from "lucide-react";
import { useAppPreferences } from "../context/AppPreferencesContext";
import { scanReceiptImage } from "../lib/receiptOcr";
import {
  applyTransactionEffect,
  loadAccounts,
  loadCustomCategories,
  loadTransactions,
  saveAccounts,
  saveCustomCategories,
  saveTransactions,
} from "../lib/storage";
import { expenseCategories, incomeCategories } from "../data/categories";
import { getCategoryMeta } from "../lib/categoryIcons";
import { getBankBrand } from "../lib/banks";
import { evaluateSimpleMath, parseNaturalEntry } from "../lib/naturalLanguage";
import {
  LHDN_RELIEF_RULES,
  type CustomCategories,
  type TaxReliefCategory,
} from "../types/malaysia";
import type { Account } from "../types/account";
import type { Transaction, TransactionType } from "../types/transaction";

const PRESET_AMOUNTS = [10, 20, 50, 100];

export const DATA_UPDATED_EVENT = "wealthos:data-updated";

export default function QuickAddModal() {
  const { quickAddOpen, closeQuickAdd, currency, currencySymbol } =
    useAppPreferences();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [customCats, setCustomCats] = useState<CustomCategories>({
    expense: [],
    income: [],
  });
  const [smartText, setSmartText] = useState("");
  const [type, setType] = useState<TransactionType>("Expense");
  const [amountInput, setAmountInput] = useState("");
  const [category, setCategory] = useState(expenseCategories[0]);
  const [accountId, setAccountId] = useState("");
  const [toAccountId, setToAccountId] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState("");
  const [taxReliefTag, setTaxReliefTag] = useState<TaxReliefCategory | "">("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrPct, setOcrPct] = useState(0);
  const [ocrMsg, setOcrMsg] = useState<string | null>(null);
  const receiptInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!quickAddOpen) return;
    const loaded = loadAccounts();
    const cats = loadCustomCategories();
    /* eslint-disable react-hooks/set-state-in-effect -- Reset modal form
       state each time Quick Log opens. */
    setAccounts(loaded);
    setCustomCats(cats);
    setSmartText("");
    setType("Expense");
    setAmountInput("");
    setCategory(expenseCategories[0]);
    setAccountId(loaded[0]?.id ?? "");
    setToAccountId(loaded[1]?.id ?? "");
    setNote("");
    setDate(new Date().toISOString().split("T")[0]);
    setTaxReliefTag("");
    setAddingCategory(false);
    setNewCategoryName("");
    setOcrBusy(false);
    setOcrPct(0);
    setOcrMsg(null);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [quickAddOpen]);

  async function handleReceiptScan(file: File) {
    setOcrBusy(true);
    setOcrPct(0);
    setOcrMsg("Scanning receipt on-device…");
    try {
      const res = await scanReceiptImage(file, accounts, (pct) =>
        setOcrPct(pct)
      );
      setType(res.parsed.type);
      if (res.parsed.amount) setAmountInput(res.parsed.amount.toFixed(2));
      setCategory(res.parsed.category);
      if (res.parsed.accountId) setAccountId(res.parsed.accountId);
      setNote(res.parsed.note);
      if (res.detectedDate) setDate(res.detectedDate);
      if (res.parsed.taxReliefTag) setTaxReliefTag(res.parsed.taxReliefTag);
      setOcrMsg(
        res.parsed.amount
          ? `Scanned ${currencySymbol} ${res.parsed.amount.toFixed(2)} — review & save.`
          : "Receipt read — verify amount & category."
      );
    } catch {
      setOcrMsg("Could not read receipt image. Try a clearer photo.");
    } finally {
      setOcrBusy(false);
    }
  }

  const parsedPreview = useMemo(
    () => (smartText.trim() ? parseNaturalEntry(smartText, accounts) : null),
    [smartText, accounts]
  );

  if (!quickAddOpen) return null;

  const categories =
    type === "Expense"
      ? [...expenseCategories, ...customCats.expense]
      : type === "Income"
        ? [...incomeCategories, ...customCats.income]
        : [];

  function switchType(next: TransactionType) {
    setType(next);
    if (next === "Expense") setCategory(expenseCategories[0]);
    else if (next === "Income") setCategory(incomeCategories[0]);
    else setCategory("Transfer");
  }

  function applySmartParse() {
    if (!parsedPreview) return;
    setType(parsedPreview.type);
    if (parsedPreview.amount) setAmountInput(parsedPreview.amount.toFixed(2));
    setCategory(parsedPreview.category);
    if (parsedPreview.accountId) setAccountId(parsedPreview.accountId);
    setNote(parsedPreview.note);
    if (parsedPreview.taxReliefTag) setTaxReliefTag(parsedPreview.taxReliefTag);
    setSmartText("");
  }

  function addPreset(delta: number) {
    const current = evaluateSimpleMath(amountInput) ?? 0;
    setAmountInput((current + delta).toFixed(2));
  }

  function handleAddCustomCategory() {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const key = type === "Income" ? "income" : "expense";
    const existing = key === "income"
      ? [...incomeCategories, ...customCats.income]
      : [...expenseCategories, ...customCats.expense];
    if (!existing.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      const next: CustomCategories = {
        ...customCats,
        [key]: [...customCats[key], trimmed],
      };
      setCustomCats(next);
      saveCustomCategories(next);
    }
    setCategory(trimmed);
    setNewCategoryName("");
    setAddingCategory(false);
  }

  const resolvedAmount = evaluateSimpleMath(amountInput);

  function handleSave() {
    if (!accountId || !resolvedAmount || resolvedAmount <= 0) return;
    if (type === "Transfer" && (!toAccountId || toAccountId === accountId)) {
      return;
    }

    const txn: Transaction = {
      id: crypto.randomUUID(),
      type,
      accountId,
      toAccountId: type === "Transfer" ? toAccountId : undefined,
      category: type === "Transfer" ? "Transfer" : category,
      amount: resolvedAmount,
      note: note.trim(),
      date: date || new Date().toISOString().split("T")[0],
      taxReliefTag:
        type === "Expense" && taxReliefTag ? taxReliefTag : undefined,
    };

    const currentTxns = loadTransactions();
    const currentAccounts = loadAccounts();
    saveTransactions([txn, ...currentTxns]);
    saveAccounts(applyTransactionEffect(currentAccounts, txn, 1));
    window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT));
    closeQuickAdd();
  }

  const canSave =
    Boolean(accountId) &&
    resolvedAmount !== null &&
    resolvedAmount > 0 &&
    (type !== "Transfer" || (Boolean(toAccountId) && toAccountId !== accountId));

  const isMathExpr =
    amountInput.trim().length > 0 && /[+\-*/]/.test(amountInput);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={closeQuickAdd}
    >
      <div
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-neutral-800 bg-neutral-950 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:w-[500px] sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Quick Log</h2>
            <p className="text-xs text-neutral-400">
              Type naturally or tap — calculator &amp; balances built in
            </p>
          </div>
          <button
            type="button"
            onClick={closeQuickAdd}
            aria-label="Close quick log"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Smart Natural Language Quick-Parse + Receipt / DuitNow QR OCR */}
        {accounts.length > 0 && (
          <div className="mt-4 space-y-2 rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
              <input
                type="text"
                value={smartText}
                onChange={(e) => setSmartText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && parsedPreview) {
                    e.preventDefault();
                    applySmartParse();
                  }
                }}
                placeholder='Smart parse: "RM 18.50 nasi lemak Maybank"'
                className="min-w-0 flex-1 bg-transparent text-xs text-white placeholder:text-neutral-500 focus:outline-none sm:text-sm"
              />
              {parsedPreview ? (
                <button
                  type="button"
                  onClick={applySmartParse}
                  className="shrink-0 rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-black hover:bg-emerald-400"
                >
                  Fill
                </button>
              ) : (
                <button
                  type="button"
                  disabled={ocrBusy}
                  onClick={() => receiptInputRef.current?.click()}
                  title="Scan receipt or DuitNow QR screenshot"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50"
                >
                  {ocrBusy ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {ocrPct}%
                    </>
                  ) : (
                    <>
                      <Camera className="h-3.5 w-3.5" />
                      Scan Receipt
                    </>
                  )}
                </button>
              )}
              <input
                ref={receiptInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleReceiptScan(file);
                  e.target.value = "";
                }}
              />
            </div>
            {parsedPreview && (
              <p className="text-[11px] text-emerald-300/90">
                Detected: <strong>{parsedPreview.type}</strong>
                {parsedPreview.amount
                  ? ` · ${currencySymbol} ${parsedPreview.amount.toFixed(2)}`
                  : ""}
                {" · "}
                {parsedPreview.category}
                {parsedPreview.taxReliefTag
                  ? ` · LHDN: ${parsedPreview.taxReliefTag}`
                  : ""}
              </p>
            )}
            {ocrMsg && (
              <p className="text-[11px] text-cyan-300">{ocrMsg}</p>
            )}
          </div>
        )}

        {/* Type segmented control */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-neutral-900 p-1">
          {(["Expense", "Income", "Transfer"] as TransactionType[]).map((t) => {
            const active = type === t;
            const activeStyle =
              t === "Expense"
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                : t === "Income"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-sky-500/20 text-sky-300 border border-sky-500/40";
            return (
              <button
                key={t}
                type="button"
                onClick={() => switchType(t)}
                className={`min-h-[40px] rounded-xl text-sm font-semibold transition ${
                  active ? activeStyle : "text-neutral-400 hover:text-white"
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>

        {accounts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/50 p-6 text-center">
            <Wallet className="mx-auto h-8 w-8 text-neutral-500" />
            <p className="mt-3 text-sm font-semibold text-white">
              Add an account first
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              Create your first bank account, cash wallet, or e-wallet so
              WealthOS knows where to track balances.
            </p>
            <Link
              href="/money"
              onClick={closeQuickAdd}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Go to Money
            </Link>
          </div>
        ) : (
          <>
            {/* Hero Amount Input with built-in math expressions */}
            <div className="mt-4 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-neutral-400">
                  {currencySymbol}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="0.00 (or 12.50+6)"
                  className="w-full bg-transparent text-3xl font-bold tabular-nums tracking-tight text-white placeholder:text-neutral-600 focus:outline-none sm:text-4xl"
                />
              </div>

              {isMathExpr && resolvedAmount !== null && (
                <p className="mt-1 text-xs font-semibold text-emerald-400">
                  = {currencySymbol} {resolvedAmount.toFixed(2)}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                {PRESET_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => addPreset(val)}
                    className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-neutral-300 transition hover:border-neutral-600 hover:text-white active:scale-95"
                  >
                    +{currencySymbol} {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Account Selector Pills */}
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                {type === "Transfer" ? "From Account" : "Account"}
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {accounts.map((acc) => {
                  const brand = getBankBrand(acc.bank);
                  const selected = acc.id === accountId;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setAccountId(acc.id)}
                      className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                        selected
                          ? "border-emerald-500 bg-emerald-500/10 text-white"
                          : "border-neutral-800 bg-neutral-900 text-neutral-400 hover:border-neutral-700"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-extrabold ${brand.badge}`}
                      >
                        {brand.short}
                      </span>
                      <span>
                        {acc.bank}
                        {acc.accountType === "Credit Card" ? " (CC)" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {type === "Transfer" && (
              <div className="mt-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  To Account (Pay Card or Transfer)
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {accounts
                    .filter((acc) => acc.id !== accountId)
                    .map((acc) => {
                      const brand = getBankBrand(acc.bank);
                      const selected = acc.id === toAccountId;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setToAccountId(acc.id)}
                          className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                            selected
                              ? "border-sky-500 bg-sky-500/10 text-white"
                              : "border-neutral-800 bg-neutral-900 text-neutral-400 hover:border-neutral-700"
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-extrabold ${brand.badge}`}
                          >
                            {brand.short}
                          </span>
                          <span>
                            {acc.bank}
                            {acc.accountType === "Credit Card" ? " (CC)" : ""}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Category Icon Grid + Custom Category creation */}
            {type !== "Transfer" && (
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Category
                  </p>
                  <button
                    type="button"
                    onClick={() => setAddingCategory((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Custom
                  </button>
                </div>

                {addingCategory && (
                  <div className="mb-2.5 flex gap-2">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddCustomCategory();
                      }}
                      placeholder="e.g. Pets, Parents, Mamak..."
                      className="min-w-0 flex-1 rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomCategory}
                      className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      Add
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {categories.map((cat) => {
                    const meta = getCategoryMeta(cat);
                    const Icon = meta.icon;
                    const active = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-2.5 text-center transition ${
                          active
                            ? "border-emerald-500 bg-emerald-500/15 text-white"
                            : "border-neutral-800/80 bg-neutral-900/70 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${active ? "text-emerald-400" : meta.color}`}
                        />
                        <span className="w-full truncate text-[11px] font-medium">
                          {cat}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional LHDN Tax Relief Tag (for Expense + MYR users) */}
            {type === "Expense" && currency === "MYR" && (
              <div className="mt-4">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  <Tag className="h-3.5 w-3.5 text-amber-400" />
                  LHDN Tax Relief Tag (Optional)
                </label>
                <select
                  value={taxReliefTag}
                  onChange={(e) =>
                    setTaxReliefTag(e.target.value as TaxReliefCategory | "")
                  }
                  className="min-h-[42px] w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 text-xs text-white focus:border-amber-500 focus:outline-none"
                >
                  <option value="">None</option>
                  {LHDN_RELIEF_RULES.map((r) => (
                    <option key={r.category} value={r.category}>
                      {r.category} (Cap RM {r.capRM.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Note & Date row */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note (e.g. Nasi lemak, Grab...)"
                className="min-h-[44px] rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 text-sm text-white placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
              />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="min-h-[44px] rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Save Button */}
            <button
              type="button"
              onClick={handleSave}
              disabled={!canSave}
              className={`mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl text-base font-bold text-white shadow-lg transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 ${
                type === "Income"
                  ? "bg-emerald-600 hover:bg-emerald-500"
                  : type === "Transfer"
                    ? "bg-sky-600 hover:bg-sky-500"
                    : "bg-rose-600 hover:bg-rose-500"
              }`}
            >
              <Check className="h-5 w-5" />
              Save {type}
              {resolvedAmount ? ` · ${currencySymbol} ${resolvedAmount.toFixed(2)}` : ""}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
