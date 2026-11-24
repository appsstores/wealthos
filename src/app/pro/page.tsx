"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Crown,
  Check,
  ShieldCheck,
  Sparkles,
  Cloud,
  Globe,
  HardDriveDownload,
  Infinity as InfinityIcon,
  RotateCcw,
} from "lucide-react";
import AppShell from "../../components/AppShell";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import {
  isNativeAndroid,
  purchaseProLifetimeNative,
  restoreProPurchasesNative,
} from "../../lib/nativeBridge";

const FREE_FEATURES = [
  "Unlimited manual logging in Malaysian Ringgit (MYR / RM)",
  "Last 1 month (30 days) of active transactions & current month Calendar",
  "3-second Quick Log, natural-language parse & Receipt OCR",
  "Accounts, Credit Cards, Bills, Portfolio, Budgets, Goals & MY Tax Hub",
  "Privacy Mode (1-tap hide balances), PIN & Fingerprint/Face Lock",
  "Zero ads, zero ad trackers — forever",
];

const PRO_FEATURES = [
  {
    icon: Sparkles,
    title: "Atlas AI Assistant (Full Access)",
    desc: "Conversational AI chat, automated insights, smart budget suggestions & purchase affordability checks.",
  },
  {
    icon: Cloud,
    title: "Unlimited Multi-Month History & Forecasts",
    desc: "Access full history beyond 1 month, browse any Calendar month, 6-month Cashflow & 6M/12M Net Worth Forecasts.",
  },
  {
    icon: Globe,
    title: "Multi-Currency (11 Currencies)",
    desc: "Go beyond MYR — switch seamlessly to USD, SGD, GBP, EUR, AUD, IDR, THB, PHP, INR & JPY.",
  },
  {
    icon: HardDriveDownload,
    title: "Full Financial Reports & Vault Backup",
    desc: "Export full financial CSV reports, transaction CSVs, and complete JSON vault backups & restores.",
  },
];

declare global {
  interface Window {
    WealthOSBilling?: {
      purchaseLifetime?: () => Promise<{ ok: boolean; message?: string }>;
      restorePurchases?: () => Promise<{ ok: boolean; restored?: boolean; message?: string }>;
    };
  }
}

export default function ProPage() {
  const { isPro, unlockProLifetime, currency } = useAppPreferences();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const priceDisplay =
    currency === "MYR"
      ? "RM 49"
      : currency === "SGD"
        ? "S$ 14.90"
        : "$12.99";

  async function handlePurchase() {
    setBusy(true);
    setStatusMsg(null);
    try {
      if (isNativeAndroid()) {
        const res = await purchaseProLifetimeNative();
        if (res.ok) {
          unlockProLifetime("google-play");
          setStatusMsg("WealthOS Pro Lifetime unlocked! Thank you for supporting an indie app.");
        } else {
          setStatusMsg(res.message ?? "Purchase was cancelled.");
        }
        return;
      }

      setStatusMsg(
        "Google Play Billing (SKU: wealthos_pro_lifetime) launches automatically inside the Google Play Android app. On Windows/Web, connect your Stripe or Lemon Squeezy checkout link."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleRestore() {
    setBusy(true);
    setStatusMsg(null);
    try {
      if (isNativeAndroid()) {
        const res = await restoreProPurchasesNative();
        if (res.ok && res.restored) {
          unlockProLifetime("google-play-restore");
          setStatusMsg("Your WealthOS Pro Lifetime purchase has been restored.");
        } else {
          setStatusMsg(res.message ?? "No previous Pro purchase found on this Google account.");
        }
        return;
      }
      setStatusMsg(
        "Sign in with the account used for your purchase, or tap Restore inside the Android app."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-4xl p-4 sm:p-6 lg:p-10">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-950/40 via-neutral-950 to-emerald-950/40 p-6 sm:p-9">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
            <Crown className="h-3.5 w-3.5" />
            One-Time Payment · No Subscription · No Ads
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            WealthOS Pro — Lifetime
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-neutral-300 sm:text-base">
            Pay once, own Pro forever. No recurring monthly fees, no ads, and no
            selling your financial data.
          </p>

          <div className="mt-6 flex flex-wrap items-end gap-4">
            <div>
              <p className="text-4xl font-extrabold tabular-nums text-white sm:text-5xl">
                {priceDisplay}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-emerald-400">
                <InfinityIcon className="h-4 w-4" />
                One-time lifetime unlock across your devices
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {isPro ? (
              <div className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-5 py-3 text-sm font-bold text-emerald-300">
                <ShieldCheck className="h-5 w-5" />
                WealthOS Pro Lifetime is Active
              </div>
            ) : (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handlePurchase()}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-extrabold text-black shadow-lg transition hover:bg-amber-300 disabled:opacity-50"
                >
                  <Crown className="h-4 w-4" />
                  Unlock Pro Lifetime ({priceDisplay})
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleRestore()}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900 px-5 py-3 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restore Purchase
                </button>
              </>
            )}
          </div>

          {statusMsg && (
            <p className="mt-4 rounded-xl border border-neutral-800 bg-black/50 px-4 py-3 text-xs text-neutral-300 sm:text-sm">
              {statusMsg}
            </p>
          )}
        </div>

        {/* Pro Highlights Grid */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PRO_FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-base font-bold text-white">
                  {item.title}
                </h2>
                <p className="mt-1 text-sm text-neutral-400">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Free Forever Section */}
        <section className="mt-8 rounded-2xl border border-neutral-800/90 bg-neutral-950 p-6">
          <h2 className="text-lg font-bold text-white">
            Included in Free Forever
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            WealthOS stays genuinely useful even without paying — with zero ads.
          </p>
          <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {FREE_FEATURES.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2.5 text-sm text-neutral-300"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-6 text-center text-xs text-neutral-500">
          Purchases on Android are processed securely via Google Play Billing.
          Read our{" "}
          <Link href="/privacy" className="underline hover:text-white">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="underline hover:text-white">
            Terms of Service
          </Link>
          .
        </p>
      </div>
    </AppShell>
  );
}
