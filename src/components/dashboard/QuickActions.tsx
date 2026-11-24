"use client";

import { useRouter } from "next/navigation";
import {
  Plus,
  Wallet,
  Receipt,
  TrendingUp,
  Target,
  Sparkles,
  Crown,
} from "lucide-react";
import { useAppPreferences } from "../../context/AppPreferencesContext";

const ACTIONS = [
  {
    href: "/money",
    icon: Wallet,
    title: "Accounts",
    desc: "Banks & e-wallets",
    badge: "bg-sky-500/15 text-sky-400",
  },
  {
    href: "/bills",
    icon: Receipt,
    title: "Bills",
    desc: "Due & mark paid",
    badge: "bg-amber-500/15 text-amber-400",
  },
  {
    href: "/portfolio",
    icon: TrendingUp,
    title: "Portfolio",
    desc: "Investments & loans",
    badge: "bg-purple-500/15 text-purple-400",
  },
  {
    href: "/plan",
    icon: Target,
    title: "Plan",
    desc: "Budgets & goals",
    badge: "bg-pink-500/15 text-pink-400",
  },
  {
    href: "/atlas",
    icon: Sparkles,
    title: "Atlas AI",
    desc: "Insights & check",
    badge: "bg-orange-500/15 text-orange-400",
  },
];

export default function QuickActions() {
  const router = useRouter();
  const { openQuickAdd, isPro } = useAppPreferences();

  return (
    <div className="rounded-2xl border border-neutral-800/90 bg-neutral-950 p-5 sm:p-6">
      <h2 className="text-lg font-bold sm:text-xl">Quick Actions</h2>
      <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
        Jump straight into common tasks.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <button
          type="button"
          onClick={openQuickAdd}
          className="flex flex-col items-start rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-left transition hover:border-emerald-400/60 hover:bg-emerald-500/15 active:scale-[0.98]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-black">
            <Plus className="h-5 w-5 stroke-[2.5]" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-white">Quick Log</h3>
          <p className="text-xs text-emerald-300/80">Add in 3 sec</p>
        </button>

        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.href}
              type="button"
              onClick={() => router.push(action.href)}
              className="flex flex-col items-start rounded-2xl border border-neutral-800/90 bg-neutral-900/50 p-4 text-left transition hover:border-neutral-700 hover:bg-neutral-900 active:scale-[0.98]"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${action.badge}`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <h3 className="mt-3 text-sm font-bold text-white">
                {action.title}
              </h3>
              <p className="text-xs text-neutral-400">{action.desc}</p>
            </button>
          );
        })}
      </div>

      {!isPro && (
        <button
          type="button"
          onClick={() => router.push("/pro")}
          className="mt-4 flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 via-neutral-900 to-emerald-500/10 px-4 py-3 text-left transition hover:border-amber-400/50"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
              <Crown className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">
                WealthOS Pro — One-Time Lifetime Unlock
              </p>
              <p className="text-xs text-neutral-400">
                No subscriptions. No ads. Pay once, own Pro forever.
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-black">
            Explore
          </span>
        </button>
      )}
    </div>
  );
}
