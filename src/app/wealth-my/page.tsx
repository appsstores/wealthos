"use client";

import { useEffect, useMemo, useState } from "react";
import { Landmark, ReceiptText, PiggyBank, CheckCircle2 } from "lucide-react";
import AppShell from "../../components/AppShell";
import { useFinance } from "../../hooks/useFinance";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import { loadMalaysiaWealth, saveMalaysiaWealth } from "../../lib/storage";
import {
  defaultMalaysiaWealth,
  LHDN_RELIEF_RULES,
  type MalaysiaWealthState,
  type TaxReliefCategory,
} from "../../types/malaysia";
import { DATA_UPDATED_EVENT } from "../../components/QuickAddModal";

const TAX_BRACKETS = [3, 6, 11, 19, 25];

export default function MalaysiaWealthPage() {
  const { transactions } = useFinance();
  const { formatAmount } = useAppPreferences();
  const [state, setState] = useState<MalaysiaWealthState>(() =>
    defaultMalaysiaWealth()
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- Hydrate MY wealth
       vault from localStorage after mount. */
    setState(loadMalaysiaWealth());
    const refresh = () => setState(loadMalaysiaWealth());
    window.addEventListener(DATA_UPDATED_EVENT, refresh);
    /* eslint-enable react-hooks/set-state-in-effect */
    return () => window.removeEventListener(DATA_UPDATED_EVENT, refresh);
  }, []);

  function update(patch: Partial<MalaysiaWealthState>) {
    setState((prev) => {
      const next = { ...prev, ...patch };
      saveMalaysiaWealth(next);
      window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT));
      return next;
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1500);
  }

  function updateManualClaim(category: TaxReliefCategory, val: number) {
    update({
      manualTaxClaims: {
        ...state.manualTaxClaims,
        [category]: Math.max(0, val),
      },
    });
  }

  const currentYear = String(new Date().getFullYear());

  // Aggregate LHDN relief claims from tagged transactions this year + manual entries.
  const taxBreakdown = useMemo(() => {
    const taggedTotals: Partial<Record<TaxReliefCategory, number>> = {};
    for (const t of transactions) {
      if (
        t.type === "Expense" &&
        t.taxReliefTag &&
        t.date.startsWith(currentYear)
      ) {
        taggedTotals[t.taxReliefTag] =
          (taggedTotals[t.taxReliefTag] ?? 0) + t.amount;
      }
    }

    const rows = LHDN_RELIEF_RULES.map((rule) => {
      const fromTxns = taggedTotals[rule.category] ?? 0;
      const manual = state.manualTaxClaims[rule.category] ?? 0;
      const claimed = fromTxns + manual;
      const eligible = Math.min(rule.capRM, claimed);
      const remaining = Math.max(0, rule.capRM - eligible);
      const pct = Math.min(100, Math.round((eligible / rule.capRM) * 100));
      return {
        ...rule,
        fromTxns,
        manual,
        claimed,
        eligible,
        remaining,
        pct,
      };
    });

    const totalEligible = rows.reduce((s, r) => s + r.eligible, 0);
    const totalCap = rows.reduce((s, r) => s + r.capRM, 0);
    const estimatedTaxSaved = totalEligible * (state.marginalTaxRate / 100);

    return { rows, totalEligible, totalCap, estimatedTaxSaved };
  }, [transactions, currentYear, state.manualTaxClaims, state.marginalTaxRate]);

  const epfTotal =
    state.epfPersaraan + state.epfSejahtera + state.epfFleksibel;
  const epfAnnualDividend = epfTotal * (state.epfDividendRate / 100);
  const epf5Yr =
    epfTotal * Math.pow(1 + state.epfDividendRate / 100, 5);

  const asbTotal =
    state.asbBalance + state.asmBalance + state.tabungHajiBalance;
  const asbAnnualDividend = asbTotal * (state.asbDividendRate / 100);
  const prsTotal = (state.prsGrowth ?? 0) + (state.prsConservative ?? 0);

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-10">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
              <Landmark className="h-3.5 w-3.5" />
              Malaysia Wealth Pack
            </span>
            <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              EPF, ASB &amp; LHDN Tax Hub
            </h1>
            <p className="mt-1.5 text-sm text-neutral-400">
              Track KWSP 3-account balances, ASB/ASM/Tabung Haji dividends, and
              maximize your YA {currentYear} LHDN personal tax reliefs.
            </p>
          </div>
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Saved
            </span>
          )}
        </div>

        {/* EPF / KWSP Section */}
        <section className="rounded-3xl border border-neutral-800/90 bg-neutral-950 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                <Landmark className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white sm:text-xl">
                  EPF / KWSP (3-Account Structure)
                </h2>
                <p className="text-xs text-neutral-400">
                  Persaraan (75%) · Sejahtera (15%) · Fleksibel (10%)
                </p>
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs font-semibold text-neutral-200">
              <input
                type="checkbox"
                checked={state.includeEpfInNetWorth}
                onChange={(e) =>
                  update({ includeEpfInNetWorth: e.target.checked })
                }
                className="accent-emerald-500"
              />
              Include in Net Worth
            </label>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Akaun Persaraan (RM)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={state.epfPersaraan || ""}
                onChange={(e) =>
                  update({ epfPersaraan: Number(e.target.value) || 0 })
                }
                placeholder="0.00"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-sm font-semibold tabular-nums text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Akaun Sejahtera (RM)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={state.epfSejahtera || ""}
                onChange={(e) =>
                  update({ epfSejahtera: Number(e.target.value) || 0 })
                }
                placeholder="0.00"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-sm font-semibold tabular-nums text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Akaun Fleksibel (RM)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={state.epfFleksibel || ""}
                onChange={(e) =>
                  update({ epfFleksibel: Number(e.target.value) || 0 })
                }
                placeholder="0.00"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-sm font-semibold tabular-nums text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-neutral-800/80 bg-neutral-900/50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-neutral-400">Total EPF Balance</p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-sky-400">
                {formatAmount(epfTotal)}
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-400">
                Est. Annual Dividend ({state.epfDividendRate}%)
              </p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-400">
                +{formatAmount(epfAnnualDividend)}/yr
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-400">
                5-Year Compounded (No New Top-up)
              </p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-white">
                {formatAmount(epf5Yr)}
              </p>
            </div>
          </div>
        </section>

        {/* ASB / ASM / Tabung Haji Section */}
        <section className="rounded-3xl border border-neutral-800/90 bg-neutral-950 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <PiggyBank className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white sm:text-xl">
                  ASB, ASM &amp; Tabung Haji
                </h2>
                <p className="text-xs text-neutral-400">
                  Track fixed-price unit trusts &amp; hibah savings.
                </p>
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs font-semibold text-neutral-200">
              <input
                type="checkbox"
                checked={state.includeAsbInNetWorth}
                onChange={(e) =>
                  update({ includeAsbInNetWorth: e.target.checked })
                }
                className="accent-emerald-500"
              />
              Include in Net Worth
            </label>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                ASB / ASN / RIA (RM)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={state.asbBalance || ""}
                onChange={(e) =>
                  update({ asbBalance: Number(e.target.value) || 0 })
                }
                placeholder="0.00"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-sm font-semibold tabular-nums text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                ASM / ASM 2 / ASM 3 (RM)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={state.asmBalance || ""}
                onChange={(e) =>
                  update({ asmBalance: Number(e.target.value) || 0 })
                }
                placeholder="0.00"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-sm font-semibold tabular-nums text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Tabung Haji (RM)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={state.tabungHajiBalance || ""}
                onChange={(e) =>
                  update({ tabungHajiBalance: Number(e.target.value) || 0 })
                }
                placeholder="0.00"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-sm font-semibold tabular-nums text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-800/80 bg-neutral-900/50 p-4">
            <div>
              <p className="text-xs text-neutral-400">Total ASNB / ASM / TH</p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-400">
                {formatAmount(asbTotal)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-neutral-400">
                Est. Annual Dividend (~{state.asbDividendRate}%)
              </p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-white">
                +{formatAmount(asbAnnualDividend)}/yr
              </p>
            </div>
          </div>
        </section>

        {/* PRS Section */}
        <section className="rounded-3xl border border-neutral-800/90 bg-neutral-950 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                <PiggyBank className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white sm:text-xl">
                  PRS
                </h2>
                <p className="text-xs text-neutral-400">
                  Private Retirement Scheme balances.
                </p>
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs font-semibold text-neutral-200">
              <input
                type="checkbox"
                checked={state.includePrsInNetWorth ?? false}
                onChange={(e) =>
                  update({ includePrsInNetWorth: e.target.checked })
                }
                className="accent-emerald-500"
              />
              Include in Net Worth
            </label>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                PRS Growth (RM)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={state.prsGrowth || ""}
                onChange={(e) =>
                  update({ prsGrowth: Number(e.target.value) || 0 })
                }
                placeholder="0.00"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-sm font-semibold tabular-nums text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                PRS Conservative (RM)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={state.prsConservative || ""}
                onChange={(e) =>
                  update({ prsConservative: Number(e.target.value) || 0 })
                }
                placeholder="0.00"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-sm font-semibold tabular-nums text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-neutral-800/80 bg-neutral-900/50 p-4">
            <p className="text-xs text-neutral-400">Total PRS</p>
            <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-400">
              {formatAmount(prsTotal)}
            </p>
          </div>
        </section>

        {/* LHDN Personal Tax Relief Tracker */}
        <section className="rounded-3xl border border-amber-500/25 bg-neutral-950 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                <ReceiptText className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white sm:text-xl">
                  LHDN Tax Relief Tracker (YA {currentYear})
                </h2>
                <p className="text-xs text-neutral-400">
                  Auto-tallies expenses tagged in Quick Log + manual receipts.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-400">Tax bracket:</span>
              <select
                value={state.marginalTaxRate}
                onChange={(e) =>
                  update({ marginalTaxRate: Number(e.target.value) })
                }
                aria-label="Marginal tax bracket"
                className="rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-bold text-amber-300"
              >
                {TAX_BRACKETS.map((b) => (
                  <option key={b} value={b}>
                    {b}%
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-amber-500/20 bg-amber-950/20 p-4">
            <div>
              <p className="text-xs text-neutral-400">
                Eligible Relief Claimed
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-white">
                {formatAmount(taxBreakdown.totalEligible)}
              </p>
              <p className="text-[11px] text-neutral-500">
                of {formatAmount(taxBreakdown.totalCap)} tracked caps
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-400">
                Est. Tax Savings ({state.marginalTaxRate}%)
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-400">
                {formatAmount(taxBreakdown.estimatedTaxSaved)}
              </p>
              <p className="text-[11px] text-neutral-500">
                Keep receipts for 7 years
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {taxBreakdown.rows.map((row) => (
              <div
                key={row.category}
                className="rounded-2xl border border-neutral-800/90 bg-neutral-900/50 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {row.category}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      {row.examples}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold tabular-nums text-amber-300">
                    {row.pct}%
                  </span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-800">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>

                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className="text-neutral-400">
                    Claimed{" "}
                    <strong className="text-white">
                      {formatAmount(row.eligible)}
                    </strong>{" "}
                    / {formatAmount(row.capRM)}
                  </span>
                  <span className="text-neutral-500">
                    Left: {formatAmount(row.remaining)}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-[11px] text-neutral-500">
                    Tagged txns: {formatAmount(row.fromTxns)} · Add manual:
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={row.manual || ""}
                    onChange={(e) =>
                      updateManualClaim(
                        row.category,
                        Number(e.target.value) || 0
                      )
                    }
                    placeholder="0"
                    className="w-24 rounded-lg border border-neutral-700 bg-neutral-950 px-2.5 py-1 text-xs font-semibold tabular-nums text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
