"use client";

import { useRouter } from "next/navigation";

const ACTIONS = [
  {
    href: "/transactions",
    icon: "💸",
    title: "Transactions",
    desc: "Add & manage",
    bg: "bg-green-600 hover:bg-green-500",
    text: "text-green-100",
  },
  {
    href: "/money",
    icon: "🏦",
    title: "Accounts",
    desc: "View balances",
    bg: "bg-blue-600 hover:bg-blue-500",
    text: "text-blue-100",
  },
  {
    href: "/bills",
    icon: "🧾",
    title: "Bills",
    desc: "Due & mark paid",
    bg: "bg-amber-600 hover:bg-amber-500",
    text: "text-amber-100",
  },
  {
    href: "/portfolio",
    icon: "📈",
    title: "Portfolio",
    desc: "Investments & loans",
    bg: "bg-purple-600 hover:bg-purple-500",
    text: "text-purple-100",
  },
  {
    href: "/plan",
    icon: "🎯",
    title: "Plan",
    desc: "Budgets & goals",
    bg: "bg-pink-600 hover:bg-pink-500",
    text: "text-pink-100",
  },
  {
    href: "/atlas",
    icon: "🤖",
    title: "Atlas AI",
    desc: "Insights & advice",
    bg: "bg-orange-600 hover:bg-orange-500",
    text: "text-orange-100",
  },
];

export default function QuickActions() {
  const router = useRouter();

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-green-500 sm:p-6">
      <h2 className="text-xl font-bold sm:text-2xl">⚡ Quick Actions</h2>
      <p className="mt-2 text-sm text-neutral-400 sm:text-base">
        Jump into the most common tasks.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {ACTIONS.map((action) => (
          <button
            key={action.href}
            onClick={() => router.push(action.href)}
            className={`min-h-[96px] rounded-xl p-4 text-left transition sm:p-5 ${action.bg}`}
          >
            <div className="text-2xl sm:text-3xl">{action.icon}</div>
            <h3 className="mt-3 font-bold">{action.title}</h3>
            <p className={`text-sm ${action.text}`}>{action.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
