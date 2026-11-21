"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import AuthAccountCard from "./AuthAccountCard";

const TABS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/money", label: "Money", icon: "💰" },
  { href: "/transactions", label: "Txns", icon: "💳" },
  { href: "/bills", label: "Bills", icon: "🧾" },
];

const MORE_LINKS = [
  { href: "/portfolio", label: "Portfolio", icon: "📈", desc: "Investments & loans" },
  { href: "/plan", label: "Plan", icon: "🎯", desc: "Budgets & savings goals" },
  { href: "/atlas", label: "Atlas AI", icon: "🤖", desc: "Spending insights" },
  { href: "/documents", label: "Documents", icon: "📄", desc: "Statements & slips" },
  { href: "/profile", label: "Profile", icon: "👤", desc: "Name, photo & password" },
];

function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-800 bg-neutral-900/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        aria-label="Primary"
      >
        <div className="grid grid-cols-5">
          {TABS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium ${
                  active ? "text-green-400" : "text-neutral-400"
                }`}
              >
                <span className="text-xl leading-none">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="flex min-h-[60px] flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-neutral-400"
          >
            <span className="text-xl leading-none">⋯</span>
            More
          </button>
        </div>
      </nav>

      {moreOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 lg:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl border border-neutral-700 bg-neutral-900 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">More</h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-800"
              >
                ✕
              </button>
            </div>
            <div className="mb-4">
              <AuthAccountCard onAction={() => setMoreOpen(false)} />
            </div>
            <div className="space-y-2">
              {MORE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-4 rounded-xl bg-neutral-800/60 p-4"
                >
                  <span className="text-2xl">{item.icon}</span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{item.label}</span>
                    <span className="block text-sm text-neutral-400">
                      {item.desc}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

/** Page shell: sidebar on desktop, bottom nav on phones. */
export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen bg-black text-white">
      <Sidebar />
      <div className="min-w-0 flex-1 pb-24 lg:pb-0">{children}</div>
      <BottomNav />
    </main>
  );
}
