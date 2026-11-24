"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AuthAccountCard from "./AuthAccountCard";

const NAV = [
  { href: "/", label: "Overview", icon: "🏠" },
  { href: "/money", label: "Money", icon: "💰" },
  { href: "/transactions", label: "Transactions", icon: "💳" },
  { href: "/bills", label: "Bills", icon: "🧾" },
  { href: "/portfolio", label: "Portfolio", icon: "📈" },
  { href: "/plan", label: "Plan", icon: "🎯" },
  { href: "/atlas", label: "Atlas AI", icon: "🤖" },
  { href: "/documents", label: "Documents", icon: "📄" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

export default function Sidebar() {
  const pathname = usePathname();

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
        <AuthAccountCard />
        <p className="pt-4 text-xs text-neutral-500">
          Harindren WealthOS · RM · Data stays on your device
        </p>
        <p className="pt-1 text-xs text-neutral-500">
          <Link href="/privacy" className="underline hover:text-white">
            Privacy Policy
          </Link>
        </p>
      </div>
    </aside>
  );
}
