"use client";

import Link from "next/link";
import { Crown, Lock } from "lucide-react";

export default function ProLockCard({
  title,
  description,
  compact = false,
}: {
  title: string;
  description: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-950/20 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
            <Lock className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-amber-200 sm:text-sm">
              {title}
            </p>
            <p className="text-[11px] text-neutral-400 sm:text-xs">
              {description}
            </p>
          </div>
        </div>
        <Link
          href="/pro"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-black transition hover:bg-amber-300"
        >
          <Crown className="h-3.5 w-3.5" />
          Unlock Pro
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-950/35 via-neutral-950 to-neutral-950 p-6 text-center sm:p-10">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/40 bg-amber-500/15 text-amber-300">
        <Crown className="h-7 w-7" />
      </div>
      <span className="mt-4 inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
        WealthOS Pro · One-Time Unlock
      </span>
      <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-neutral-400">
        {description}
      </p>
      <Link
        href="/pro"
        className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-extrabold text-black shadow-lg transition hover:bg-amber-300"
      >
        <Crown className="h-4 w-4" />
        Unlock WealthOS Pro (One-Time RM 49)
      </Link>
      <p className="mt-3 text-xs text-neutral-500">
        No monthly subscription · No ads · Pay once, own forever
      </p>
    </div>
  );
}
