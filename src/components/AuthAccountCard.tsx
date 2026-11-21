"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../hooks/useAuth";

/**
 * Signed-in account card (name, email, sync status, log out) or a
 * "Sign in to sync" button when cloud is configured and nobody is
 * signed in. Shared by the desktop sidebar and the mobile More sheet
 * so the account is reachable on phones too.
 */
export default function AuthAccountCard({
  onAction,
}: {
  onAction?: () => void;
}) {
  const router = useRouter();
  const auth = useAuth();

  if (auth.configured && auth.user) {
    return (
      <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-3">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-800 text-lg">
            {auth.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={auth.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <span>{auth.avatarEmoji ?? (auth.displayName ?? auth.user.email ?? "?").charAt(0).toUpperCase()}</span>
            )}
          </span>
          <span className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {auth.displayName ?? auth.user.email}
            </p>
            <p className="truncate text-xs text-neutral-400">{auth.user.email}</p>
          </span>
        </div>
        <p className="mt-1 text-xs text-green-400">✓ Account syncing</p>
        <button
          type="button"
          onClick={() => {
            onAction?.();
            void auth.signOut().then(() => router.push("/"));
          }}
          className="mt-2 w-full rounded-lg border border-neutral-700 px-3 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
        >
          Log out
        </button>
        <p className="mt-2 text-[11px] leading-snug text-neutral-500">
          Logging out keeps your data on this device — it just stops syncing.
        </p>
      </div>
    );
  }

  if (auth.configured) {
    return (
      <Link
        href="/auth"
        onClick={onAction}
        className="block rounded-lg bg-white px-3 py-2 text-center text-sm font-semibold text-black hover:bg-neutral-200"
      >
        Sign in to sync
      </Link>
    );
  }

  return null;
}
