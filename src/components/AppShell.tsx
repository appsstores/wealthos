"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Wallet,
  ArrowLeftRight,
  Receipt,
  MoreHorizontal,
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
  X,
  WifiOff,
  Shield,
  Landmark,
} from "lucide-react";
import Sidebar from "./Sidebar";
import AuthAccountCard from "./AuthAccountCard";
import { useAppPreferences } from "../context/AppPreferencesContext";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/money", label: "Money", icon: Wallet },
  { href: "/transactions", label: "Txns", icon: ArrowLeftRight },
  { href: "/bills", label: "Bills", icon: Receipt },
];

const MORE_LINKS = [
  {
    href: "/portfolio",
    label: "Portfolio",
    icon: TrendingUp,
    desc: "Investments & loans",
    color: "text-purple-400 bg-purple-500/15",
  },
  {
    href: "/plan",
    label: "Plan",
    icon: Target,
    desc: "Budgets & savings goals",
    color: "text-pink-400 bg-pink-500/15",
  },
  {
    href: "/wealth-my",
    label: "MY Wealth & Tax",
    icon: Landmark,
    desc: "EPF/KWSP, ASB & LHDN tax reliefs",
    color: "text-cyan-400 bg-cyan-500/15",
  },
  {
    href: "/atlas",
    label: "Atlas AI",
    icon: Sparkles,
    desc: "Smart spending insights",
    color: "text-amber-400 bg-amber-500/15",
  },
  {
    href: "/documents",
    label: "Documents",
    icon: FileText,
    desc: "Statements & salary slips",
    color: "text-sky-400 bg-sky-500/15",
  },
  {
    href: "/pro",
    label: "WealthOS Pro",
    icon: Crown,
    desc: "One-time lifetime unlock · No ads",
    color: "text-amber-300 bg-amber-500/20",
  },
  {
    href: "/profile",
    label: "Settings & Profile",
    icon: User,
    desc: "Currency, PIN lock, backup & account",
    color: "text-emerald-400 bg-emerald-500/15",
  },
];

function MobileTopBar() {
  const {
    privacyMode,
    togglePrivacyMode,
    hasPin,
    lockNow,
    isPro,
    currency,
  } = useAppPreferences();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-neutral-800/80 bg-[#050507]/90 px-4 py-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur-lg lg:hidden">
      <Link href="/" className="flex items-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/wealthos-icon.jpg"
          alt="WealthOS"
          className="h-8 w-8 rounded-lg border border-neutral-800 object-cover"
        />
        <div className="flex items-center gap-1.5">
          <span className="text-base font-bold tracking-tight text-white">
            WealthOS
          </span>
          {isPro && (
            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-300">
              PRO
            </span>
          )}
        </div>
      </Link>

      <div className="flex items-center gap-2">
        <Link
          href="/profile"
          className="rounded-lg border border-neutral-800 bg-neutral-900 px-2.5 py-1.5 text-xs font-semibold text-neutral-300"
        >
          {currency}
        </Link>

        <button
          type="button"
          onClick={togglePrivacyMode}
          aria-label={privacyMode ? "Show balances" : "Hide balances"}
          className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
            privacyMode
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
              : "border-neutral-800 bg-neutral-900 text-neutral-300"
          }`}
        >
          {privacyMode ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>

        {hasPin && (
          <button
            type="button"
            onClick={lockNow}
            aria-label="Lock app"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-300"
          >
            <Lock className="h-4 w-4" />
          </button>
        )}

        {!isPro && (
          <Link
            href="/pro"
            aria-label="WealthOS Pro"
            className="flex h-9 items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/15 px-2.5 text-xs font-semibold text-amber-300"
          >
            <Crown className="h-3.5 w-3.5" />
            Pro
          </Link>
        )}
      </div>
    </header>
  );
}

function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-800/90 bg-neutral-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
        aria-label="Primary"
      >
        <div className="grid grid-cols-5">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition ${
                  active ? "text-emerald-400" : "text-neutral-400"
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? "stroke-[2.4]" : ""}`} />
                {item.label}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={`flex min-h-[60px] flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition ${
              moreOpen ? "text-emerald-400" : "text-neutral-400"
            }`}
          >
            <MoreHorizontal className="h-5 w-5" />
            More
          </button>
        </div>
      </nav>

      {moreOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full overflow-y-auto rounded-t-3xl border border-neutral-800 bg-neutral-950 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">More</h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-neutral-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mb-4">
              <AuthAccountCard onAction={() => setMoreOpen(false)} />
            </div>
            <div className="space-y-2">
              {MORE_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center gap-3.5 rounded-2xl border border-neutral-800/80 bg-neutral-900/70 p-3.5 transition hover:border-neutral-700"
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-white">
                        {item.label}
                      </span>
                      <span className="block text-xs text-neutral-400">
                        {item.desc}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-center gap-4 border-t border-neutral-800 pt-4 text-xs text-neutral-500">
              <Link
                href="/privacy"
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-1 hover:text-white"
              >
                <Shield className="h-3.5 w-3.5" />
                Privacy Policy
              </Link>
              <span>·</span>
              <Link
                href="/terms"
                onClick={() => setMoreOpen(false)}
                className="hover:text-white"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

/** Page shell: sidebar on desktop, top action bar + bottom nav + Quick-Add FAB on phones. */
export default function AppShell({ children }: { children: ReactNode }) {
  const { openQuickAdd, isOnline } = useAppPreferences();

  return (
    <main className="flex min-h-screen bg-[#050507] text-white">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col pb-24 lg:pb-0">
        <MobileTopBar />
        {!isOnline && (
          <div className="flex items-center justify-center gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-medium text-amber-200">
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            <span>
              Offline mode — your changes stay saved on this device and sync
              automatically once reconnected.
            </span>
          </div>
        )}
        <div className="flex-1">{children}</div>
      </div>

      {/* Global Floating Quick-Add Action Button */}
      <button
        type="button"
        onClick={openQuickAdd}
        aria-label="Quick log transaction"
        title="Quick Log Transaction"
        className="fixed bottom-20 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-black shadow-xl shadow-emerald-950/80 ring-1 ring-emerald-300/40 transition hover:bg-emerald-400 active:scale-95 lg:bottom-8 lg:right-8"
      >
        <Plus className="h-7 w-7 stroke-[2.5]" />
      </button>

      <BottomNav />
    </main>
  );
}
