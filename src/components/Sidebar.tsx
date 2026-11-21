"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../hooks/useAuth";

const NAV = [
  { href: "/", label: "Overview", icon: "🏠" },
  { href: "/money", label: "Money", icon: "💰" },
  { href: "/transactions", label: "Transactions", icon: "💳" },
  { href: "/bills", label: "Bills", icon: "🧾" },
  { href: "/portfolio", label: "Portfolio", icon: "📈" },
  { href: "/plan", label: "Plan", icon: "🎯" },
  { href: "/atlas", label: "Atlas AI", icon: "🤖" },
  { href: "/documents", label: "Documents", icon: "📄" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-neutral-800 bg-neutral-900 p-6 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <h1 className="text-2xl font-bold text-white">WealthOS</h1>
      <p className="mt-1 text-sm text-neutral-400">Personal AI Finance</p>

      <nav className="mt-10 space-y-2">
        {NAV.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg px-3 py-2 transition ${
                active
                  ? "bg-green-600 font-semibold text-white"
                  : "text-neutral-300 hover:bg-neutral-800 hover:text-white"
              }`}
            >
              {item.icon} {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-10">
        {auth.configured && auth.user ? (
          <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-3">
            <p className="truncate text-sm font-semibold text-white">
              {auth.displayName ?? auth.user.email}
            </p>
            <p className="truncate text-xs text-neutral-400">
              {auth.user.email}
            </p>
            <p className="mt-1 text-xs text-green-400">
              ✓ Account syncing
            </p>
            <button
              type="button"
              onClick={() => {
                void auth.signOut().then(() => router.push("/"));
              }}
              className="mt-2 w-full rounded-lg border border-neutral-700 px-3 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
            >
              Log out
            </button>
            <p className="mt-2 text-[11px] leading-snug text-neutral-500">
              Logging out keeps your data on this device — it just stops
              syncing.
            </p>
          </div>
        ) : auth.configured ? (
          <Link
            href="/auth"
            className="block rounded-lg bg-white px-3 py-2 text-center text-sm font-semibold text-black hover:bg-neutral-200"
          >
            Sign in to sync
          </Link>
        ) : null}
        <p className="pt-4 text-xs text-neutral-500">
          Harindren WealthOS · RM · Data stays on your device
        </p>
      </div>
    </aside>
  );
}
