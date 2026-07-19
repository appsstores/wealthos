"use client";

import { useRouter } from "next/navigation";

export default function QuickActions() {
  const router = useRouter();

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 transition hover:border-green-500">

      <h2 className="text-2xl font-bold">
        ⚡ Quick Actions
      </h2>

      <p className="mt-2 text-neutral-400">
        Jump into the most common tasks.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-4">

        <button
          onClick={() => router.push("/transactions")}
          className="rounded-xl bg-green-600 p-5 text-left transition hover:bg-green-500"
        >
          <div className="text-3xl">
            💸
          </div>

          <h3 className="mt-4 font-bold">
            Transactions
          </h3>

          <p className="text-sm text-green-100">
            Add & manage
          </p>
        </button>

        <button
          onClick={() => router.push("/money")}
          className="rounded-xl bg-blue-600 p-5 text-left transition hover:bg-blue-500"
        >
          <div className="text-3xl">
            🏦
          </div>

          <h3 className="mt-4 font-bold">
            Accounts
          </h3>

          <p className="text-sm text-blue-100">
            View balances
          </p>
        </button>

        <button
          className="rounded-xl bg-purple-600 p-5 text-left transition hover:bg-purple-500"
        >
          <div className="text-3xl">
            📄
          </div>

          <h3 className="mt-4 font-bold">
            Upload Statement
          </h3>

          <p className="text-sm text-purple-100">
            Coming Soon
          </p>
        </button>

        <button
          className="rounded-xl bg-orange-600 p-5 text-left transition hover:bg-orange-500"
        >
          <div className="text-3xl">
            🤖
          </div>

          <h3 className="mt-4 font-bold">
            Atlas AI
          </h3>

          <p className="text-sm text-orange-100">
            Coming Soon
          </p>
        </button>

      </div>

    </div>
  );
}