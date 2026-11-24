"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Wallet,
  ArrowLeftRight,
  Receipt,
  TrendingUp,
  Target,
  Sparkles,
  FileText,
  User,
  Crown,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Landmark,
} from "lucide-react";
import AuthAccountCard from "./AuthAccountCard";
import { useAppPreferences } from "../context/AppPreferencesContext";

const NAV = [
  { href: "/", label: "Overview", icon: Home },
  { href: "/money", label: "Money", icon: Wallet },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/bills", label: "Bills", icon: Receipt },
  { href: "/portfolio", label: "Portfolio", icon: TrendingUp },
  { href: "/plan", label: "Plan", icon: Target },
  { href: "/wealth-my", label: "MY Wealth & Tax", icon: Landmark },
  { href: "/atlas", label: "Atlas AI", icon: Sparkles },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/profile", label: "Profile", icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();
  const {
    currency,
    privacyMode,
    togglePrivacyMode,
    hasPin,
    lockNow,
    openQuickAdd,
    isPro,
  } = useAppPreferences();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-neutral-800/80 bg-neutral-950 p-5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      {/* Brand header */}
      <div className="flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/wealthos-icon.jpg"
            alt="WealthOS"
            className="h-9 w-9 rounded-xl border border-neutral-800 object-cover"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold tracking-tight text-white">
                WealthOS
              </span>
              {isPro && (
                <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  PRO
                </span>
              )}
            </div>
            <p className="text-[11px] text-neutral-400">Personal Finance OS</p>
          </div>
        </Link>
      </div>

      {/* Primary Quick Log CTA */}
      <button
        type="button"
        onClick={openQuickAdd}
        className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-950/50 transition hover:bg-emerald-500 active:scale-[0.98]"
      >
        <Plus className="h-4 w-4" />
        Quick Log
      </button>

      {/* Utility Controls */}
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={togglePrivacyMode}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
            privacyMode
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white"
          }`}
          title="Hide or show balances"
        >
          {privacyMode ? (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              Hidden
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              Privacy
            </>
          )}
        </button>

        {hasPin && (
          <button
            type="button"
            onClick={lockNow}
            className="flex items-center justify-center gap-1 rounded-lg border border-neutral-800 bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-neutral-400 transition hover:border-neutral-700 hover:text-white"
            title="Lock app with PIN"
          >
            <Lock className="h-3.5 w-3.5" />
          </button>
        )}

        <Link
          href="/profile"
          className="rounded-lg border border-neutral-800 bg-neutral-900 px-2.5 py-1.5 text-xs font-semibold text-neutral-300 hover:border-neutral-700 hover:text-white"
          title="Change currency"
        >
          {currency}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="mt-6 flex-1 space-y-1 overflow-y-auto pr-1">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                active
                  ? "bg-emerald-500/15 font-semibold text-emerald-400"
                  : "text-neutral-400 hover:bg-neutral-900 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {!isPro && (
          <Link
            href="/pro"
            className="mt-3 flex items-center gap-3 rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-emerald-500/10 px-3 py-2.5 text-sm font-semibold text-amber-300 transition hover:border-amber-400/50"
          >
            <Crown className="h-4 w-4 shrink-0 text-amber-400" />
            <span>WealthOS Pro</span>
          </Link>
        )}
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-4">
        <AuthAccountCard />
        <p className="pt-3 text-[11px] text-neutral-500">
          WealthOS · {currency} · No Ads
        </p>
        <div className="flex items-center gap-3 pt-1 text-[11px] text-neutral-500">
          <Link href="/privacy" className="underline hover:text-white">
            Privacy
          </Link>
          <Link href="/terms" className="underline hover:text-white">
            Terms
          </Link>
          <Link href="/pro" className="underline hover:text-amber-300">
            Pro
          </Link>
        </div>
      </div>
    </aside>
  );
}
