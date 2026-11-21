"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { UseAuth } from "../hooks/useAuth";
import { saveUserName } from "../lib/storage";

type Mode = "signin" | "signup" | "forgot";

/**
 * Sign up / sign in / forgot password card, in the app's black theme.
 * Used by the /auth page. When cloud sync is not configured it explains
 * that instead of showing a broken form.
 */
export default function AuthForm({ auth }: { auth: UseAuth }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        if (!name.trim()) {
          setError("Please enter your name.");
          return;
        }
        if (password.length < 6) {
          setError("Password must be at least 6 characters.");
          return;
        }
        const result = await auth.signUp(name, email, password);
        if (!result.ok) {
          setError(result.message ?? "Sign up failed.");
          return;
        }
        // Keep the local greeting working even before email confirmation.
        saveUserName(name.trim());
        if (result.needsConfirmation) {
          // Stay on this screen so the confirmation message is seen.
          setNotice(
            result.message ??
              "Account created — check your email for a confirmation link, then sign in."
          );
          setMode("signin");
          return;
        }
        setNotice(
          result.message ??
            "Account created — you are signed in and your data will now sync across devices."
        );
        router.push("/");
      } else if (mode === "signin") {
        const result = await auth.signIn(email, password);
        if (!result.ok) {
          setError(result.message ?? "Sign in failed.");
          return;
        }
        router.push("/");
      } else {
        const result = await auth.sendPasswordReset(email);
        if (!result.ok) {
          setError(result.message ?? "Could not send the reset email.");
          return;
        }
        setNotice(result.message ?? "Reset email sent.");
      }
    } finally {
      setBusy(false);
    }
  };

  if (!auth.configured) {
    return (
      <div className="w-full rounded-2xl border border-neutral-800 bg-neutral-950 p-6 sm:p-8">
        <h1 className="text-3xl font-bold">Cloud sync not set up yet</h1>
        <p className="mt-3 text-neutral-400">
          Sign up and login need a free Supabase project to be connected
          first. Until then, WealthOS keeps working on this device only —
          your data stays here and is not lost.
        </p>
        <p className="mt-3 text-sm text-neutral-500">
          Setup takes about 5 minutes: create a free project at Supabase,
          run the schema in supabase/schema.sql, and add the project URL and
          anon key as environment variables (see the README).
        </p>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mt-6 w-full rounded-lg bg-white px-6 py-3 font-semibold text-black hover:bg-neutral-200"
        >
          Continue on this device
        </button>
      </div>
    );
  }

  return (
    <div className="w-full rounded-2xl border border-neutral-800 bg-neutral-950 p-6 sm:p-8">
      <h1 className="text-3xl font-bold">
        {mode === "signup"
          ? "Create your account"
          : mode === "forgot"
            ? "Reset your password"
            : "Welcome back 👋"}
      </h1>
      <p className="mt-3 text-neutral-400">
        {mode === "signup"
          ? "One account syncs your money across the website, the Windows app and the Android app."
          : mode === "forgot"
            ? "Enter the email you signed up with and we'll send you a reset link."
            : "Sign in to sync your money across all your devices."}
      </p>

      <div className="mt-6 flex rounded-lg bg-neutral-900 p-1">
        {(
          [
            ["signin", "Sign in"],
            ["signup", "Sign up"],
            ["forgot", "Forgot password"],
          ] as [Mode, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setMode(value);
              setError(null);
              setNotice(null);
            }}
            className={`flex-1 rounded-md px-2 py-2 text-sm font-semibold ${
              mode === value
                ? "bg-white text-black"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="mt-6 space-y-4"
      >
        {mode === "signup" ? (
          <div>
            <label
              htmlFor="auth-name"
              className="block text-sm font-medium text-neutral-300"
            >
              Your name
            </label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              className="mt-2 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-3 text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
            />
          </div>
        ) : null}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-sm font-medium text-neutral-300"
          >
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className="mt-2 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-3 text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
          />
        </div>

        {mode !== "forgot" ? (
          <div>
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium text-neutral-300"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "signup" ? "At least 6 characters" : "Your password"}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              required
              minLength={6}
              className="mt-2 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-3 text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
            />
          </div>
        ) : null}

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
          {busy
            ? "Please wait…"
            : mode === "signup"
              ? "Create account"
              : mode === "forgot"
                ? "Send reset link"
                : "Sign in"}
        </button>
      </form>

      {mode !== "forgot" ? (
        <button
          type="button"
          onClick={() => {
            setMode("forgot");
            setError(null);
            setNotice(null);
          }}
          className="mt-4 w-full text-center text-sm text-neutral-400 underline hover:text-white"
        >
          Forgot your password?
        </button>
      ) : null}

      <button
        type="button"
        onClick={() => router.push("/")}
        className="mt-2 w-full text-center text-sm text-neutral-500 hover:text-white"
      >
        Continue without an account — data stays on this device only
      </button>
    </div>
  );
}
