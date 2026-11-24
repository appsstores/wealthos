"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { AlertTriangle, BellRing, ChevronRight } from "lucide-react";
import { computeSmartAlerts } from "../../lib/alerts";
import { triggerNativeNotification } from "../../lib/nativeBridge";
import type { useFinance } from "../../hooks/useFinance";

const NOTIFIED_KEY = "wealthos_notified_alerts_day";

export default function SmartAlertsBanner({
  finance,
}: {
  finance: ReturnType<typeof useFinance>;
}) {
  const alerts = useMemo(
    () =>
      computeSmartAlerts(
        finance.bills,
        finance.budgets,
        finance.transactions
      ),
    [finance.bills, finance.budgets, finance.transactions]
  );

  // Dispatch native Android local notifications once per day per alert.
  useEffect(() => {
    if (alerts.length === 0 || typeof window === "undefined") return;
    const today = new Date().toISOString().split("T")[0];
    let sentMap: Record<string, string> = {};
    try {
      sentMap = JSON.parse(localStorage.getItem(NOTIFIED_KEY) ?? "{}") as Record<
        string,
        string
      >;
    } catch {
      sentMap = {};
    }

    let changed = false;
    alerts.forEach((alert, idx) => {
      if (sentMap[alert.id] !== today) {
        triggerNativeNotification(alert.title, alert.body, 3000 + idx);
        sentMap[alert.id] = today;
        changed = true;
      }
    });

    if (changed) {
      localStorage.setItem(NOTIFIED_KEY, JSON.stringify(sentMap));
    }
  }, [alerts]);

  if (alerts.length === 0) return null;

  return (
    <div className="mt-4 space-y-2">
      {alerts.slice(0, 3).map((alert) => {
        const danger = alert.severity === "danger";
        return (
          <Link
            key={alert.id}
            href={alert.href}
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition ${
              danger
                ? "border-rose-500/35 bg-rose-950/30 hover:border-rose-400/60"
                : "border-amber-500/35 bg-amber-950/30 hover:border-amber-400/60"
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              {danger ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              ) : (
                <BellRing className="h-4 w-4 shrink-0 text-amber-400" />
              )}
              <div className="min-w-0">
                <p
                  className={`truncate text-xs font-bold sm:text-sm ${
                    danger ? "text-rose-200" : "text-amber-200"
                  }`}
                >
                  {alert.title}
                </p>
                <p className="truncate text-[11px] text-neutral-400 sm:text-xs">
                  {alert.body}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-neutral-500" />
          </Link>
        );
      })}
    </div>
  );
}
