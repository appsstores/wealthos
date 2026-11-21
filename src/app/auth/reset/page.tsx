"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "../../../components/AppShell";
import { useAuth } from "../../../hooks/useAuth";
import { getSupabase, isCloudConfigured } from "../../../lib/supabase";

/**
 * Password reset landing page.
 *
 * Supabase emails a link to this page. The link carries the session
 * either as a URL hash (#access_token=...) — which the Supabase client
 * picks up automatically — or as a ?code=... (PKCE), which we exchange
 * here. Once the session is live, the user sets a new password.
 */
export default function ResetPasswordPage() {
  const auth = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Ready immediately when cloud sync is not configured (nothing to check).
  const [ready, setReady] = useState(() => !isCloudConfigured());

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      return;
    }

    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    const finish = () => {
      if (!cancelled) setReady(true);
    };

    if (code) {
      // PKCE flow: exchange the code for a session.
      supabase.auth
        .exchangeCodeForSession(code)
        .catch(() => {
          // If the exchange fails the session may already exist via the
          // URL hash; the form below will surface any real problem.
        })
        .finally(finish);
    } else {
      // Hash flow: the client detects the session from the URL itself.
      // Give it a moment, then show the form either way.
      const timer = setTimeout(finish, 800);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, []);

  const submit = async () => {
    setError(null);
    setNotice(null);
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    if (!auth.user) {
      setError(
        "This reset link isn't valid any more — please request a new one from the sign-in page."
      );
      return;
    }
    setBusy(true);
    try {
      const result = await auth.updatePassword(password);
      if (!result.ok) {
        setError(result.message ?? "Could not update the password.");
        return;
      }
      setNotice(result.message ?? "Password updated.");
      setTimeout(() => router.push("/"), 1500);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center justify-center p-4 sm:p-6">
        <div className="w-full rounded-2xl border border-neutral-800 bg-neutral-950 p-6 sm:p-8">
          <h1 className="text-3xl font-bold">Choose a new password</h1>
          <p className="mt-3 text-neutral-400">
            Enter a new password for your WealthOS account.
          </p>

          {!auth.configured ? (
            <p className="mt-6 rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-3 text-sm text-neutral-300">
              Cloud sync is not set up yet, so password reset is unavailable.
            </p>
          ) : !ready || auth.loading ? (
            <p className="mt-6 text-neutral-400">Checking your reset link…</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
              className="mt-6 space-y-4"
            >
              <div>
                <label
                  htmlFor="reset-password"
                  className="block text-sm font-medium text-neutral-300"
                >
                  New password
                </label>
                <input
                  id="reset-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  className="mt-2 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-3 text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="reset-confirm"
                  className="block text-sm font-medium text-neutral-300"
                >
                  Confirm new password
                </label>
                <input
                  id="reset-confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Repeat the new password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  className="mt-2 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-3 text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                />
              </div>

              {error ? (
                <p className="rounded-lg border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-300">
                  {error}
                </p>
              ) : null}
              {notice ? (
                <p className="rounded-lg border border-green-900 bg-green-950/50 px-4 py-3 text-sm text-green-300">
                  {notice}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg bg-white px-6 py-3 font-semibold text-black hover:bg-neutral-200 disabled:opacity-50"
              >
                {busy ? "Please wait…" : "Save new password"}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => router.push("/auth")}
            className="mt-4 w-full text-center text-sm text-neutral-400 underline hover:text-white"
          >
            Back to sign in
          </button>
        </div>
      </div>
    </AppShell>
  );
}
