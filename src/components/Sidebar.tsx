"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  function navClass(path: string) {
    return `block rounded-lg px-3 py-2 transition ${
      pathname === path
        ? "bg-blue-600 text-white"
        : "text-neutral-300 hover:bg-neutral-800 hover:text-white"
    }`;
  }

  return (
    <aside className="w-64 h-screen bg-neutral-900 border-r border-neutral-800 p-6">

      <h1 className="text-2xl font-bold text-white">
        WealthOS
      </h1>

      <p className="mt-1 text-sm text-neutral-400">
        Personal AI Finance
      </p>

      <nav className="mt-10 space-y-2">

        <Link href="/" className={navClass("/")}>
          🏠 Overview
        </Link>

        <Link href="/money" className={navClass("/money")}>
          💰 Money
        </Link>

        <Link
          href="/transactions"
          className={navClass("/transactions")}
        >
          💳 Transactions
        </Link>

        <Link
          href="/documents"
          className={navClass("/documents")}
        >
          📄 Documents
        </Link>

        <Link
          href="#"
          className="block rounded-lg px-3 py-2 text-neutral-500 cursor-not-allowed"
        >
          📈 Investments
        </Link>

        <Link
          href="#"
          className="block rounded-lg px-3 py-2 text-neutral-500 cursor-not-allowed"
        >
          🏦 Loans
        </Link>

        <Link
          href="#"
          className="block rounded-lg px-3 py-2 text-neutral-500 cursor-not-allowed"
        >
          🤖 Atlas AI
        </Link>

        <Link
          href="#"
          className="block rounded-lg px-3 py-2 text-neutral-500 cursor-not-allowed"
        >
          ⚙ Settings
        </Link>

      </nav>

    </aside>
  );
}