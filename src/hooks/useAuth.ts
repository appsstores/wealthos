"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabase, isCloudConfigured } from "../lib/supabase";

/**
 * Auth state for WealthOS, backed by Supabase Auth.
 *
 * - When cloud sync is not configured (no env vars), `configured` is
 *   false, `user` is always null and every action returns a friendly
 *   "not configured" error — the app keeps working in local-only mode.
 * - Sessions persist in localStorage via the Supabase client, so a
 *   sign-in on the web site also signs in the Windows .exe and Android
 *   .apk wrappers (they load the same site).
 * - Signing out never deletes local data; it only stops syncing.
 */

const PUBLIC_WEB_ORIGIN = "https://wealthos-harz3.vercel.app";

/**
 * When running inside the offline-bundled Android APK (https://localhost) or
 * Windows desktop app (http://127.0.0.1), email confirmation & password reset
 * links must open the live public web URL rather than localhost.
 */
function publicRedirectOrigin(): string {
  if (typeof window === "undefined") return PUBLIC_WEB_ORIGIN;
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    return PUBLIC_WEB_ORIGIN;
  }
  return window.location.origin;
}

export interface AuthResult {
  ok: boolean;
  /** User-facing message, e.g. "Check your email to confirm your account." */
  message?: string;
  /** True when sign-up succeeded but the user must confirm by email first. */
  needsConfirmation?: boolean;
}

export function useAuth() {
  const configured = isCloudConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(configured);

  useEffect(() => {
    const supabase = getSupabase();
    // When unconfigured, `loading` already starts as false (see useState
    // above), so there is nothing to do here.
    if (!supabase) {
      return;
    }

    let cancelled = false;

    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (cancelled) return;
        setSession(nextSession);
        setUser(nextSession?.user ?? null);
        setLoading(false);
      }
    );

    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, []);

  const notConfigured = useCallback((): AuthResult => {
    return {
      ok: false,
      message:
        "Cloud sync is not set up yet — ask the app owner to add the Supabase keys. Your data stays on this device for now.",
    };
  }, []);

  const signUp = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<AuthResult> => {
      const supabase = getSupabase();
      if (!supabase) return notConfigured();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { display_name: name.trim() },
          emailRedirectTo: `${publicRedirectOrigin()}/auth/`,
        },
      });

      if (error) return { ok: false, message: friendlyAuthError(error.message) };

      // When email confirmation is on in Supabase, the user has no
      // session yet and must confirm via email first.
      if (!data.session) {
        return {
          ok: true,
          needsConfirmation: true,
          message:
            "Account created — check your email for a confirmation link, then sign in.",
        };
      }
      return { ok: true };
    },
    [notConfigured]
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const supabase = getSupabase();
      if (!supabase) return notConfigured();

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) return { ok: false, message: friendlyAuthError(error.message) };
      return { ok: true };
    },
    [notConfigured]
  );

  const signOut = useCallback(async (): Promise<void> => {
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase.auth.signOut();
  }, []);

  /**
   * Permanently delete the signed-in account and its cloud data.
   * Calls the `delete_own_account` database function (SECURITY DEFINER —
   * it deletes the caller's own row from auth.users, which cascades to
   * their user_data row). The app itself cannot delete an auth user.
   */
  const deleteAccount = useCallback(async (): Promise<AuthResult> => {
    const supabase = getSupabase();
    if (!supabase) return notConfigured();

    const { error } = await supabase.rpc("delete_own_account");
    if (error) {
      return {
        ok: false,
        message: friendlyAuthError(error.message),
      };
    }
    await supabase.auth.signOut();
    return { ok: true, message: "Your account has been deleted." };
  }, [notConfigured]);

  const sendPasswordReset = useCallback(
    async (email: string): Promise<AuthResult> => {
      const supabase = getSupabase();
      if (!supabase) return notConfigured();

      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          // Supabase sends the user here after they click the email link.
          redirectTo: `${publicRedirectOrigin()}/auth/reset/`,
        }
      );

      if (error) return { ok: false, message: friendlyAuthError(error.message) };
      return {
        ok: true,
        message:
          "If an account exists for that email, a password reset link is on its way.",
      };
    },
    [notConfigured]
  );

  /** Set a new password after following a reset link (user must be signed in via the link). */
  const updatePassword = useCallback(
    async (newPassword: string): Promise<AuthResult> => {
      const supabase = getSupabase();
      if (!supabase) return notConfigured();

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) return { ok: false, message: friendlyAuthError(error.message) };
      return { ok: true, message: "Password updated — you can now sign in." };
    },
    [notConfigured]
  );

  /**
   * Update the profile stored on the account (display name, avatar
   * emoji and/or photo URL). Supabase merges this into the user's
   * metadata, so it follows the user to every device on sign-in.
   */
  const updateProfile = useCallback(
    async (patch: {
      displayName?: string | null;
      avatarEmoji?: string | null;
      avatarUrl?: string | null;
    }): Promise<AuthResult> => {
      const supabase = getSupabase();
      if (!supabase) return notConfigured();

      const data: Record<string, string | null> = {};
      if (patch.displayName !== undefined) {
        data.display_name = patch.displayName;
      }
      if (patch.avatarEmoji !== undefined) {
        data.avatar_emoji = patch.avatarEmoji;
      }
      if (patch.avatarUrl !== undefined) {
        data.avatar_url = patch.avatarUrl;
      }

      const { error } = await supabase.auth.updateUser({ data });

      if (error) return { ok: false, message: friendlyAuthError(error.message) };
      return { ok: true, message: "Profile updated." };
    },
    [notConfigured]
  );

  return {
    configured,
    loading,
    user,
    session,
    /** Display name from the account, if the user set one at sign-up. */
    displayName:
      typeof user?.user_metadata?.display_name === "string"
        ? (user.user_metadata.display_name as string)
        : null,
    /** Avatar emoji from the account, if the user picked one. */
    avatarEmoji:
      typeof user?.user_metadata?.avatar_emoji === "string"
        ? (user.user_metadata.avatar_emoji as string)
        : null,
    /** Profile photo URL from the account, if the user uploaded one. */
    avatarUrl:
      typeof user?.user_metadata?.avatar_url === "string"
        ? (user.user_metadata.avatar_url as string)
        : null,
    signUp,
    signIn,
    signOut,
    deleteAccount,
    sendPasswordReset,
    updatePassword,
    updateProfile,
  };
}

export type UseAuth = ReturnType<typeof useAuth>;

/** Turn Supabase's technical messages into plain English. */
function friendlyAuthError(message: string): string {
  if (/invalid login credentials/i.test(message)) {
    return "That email or password doesn't match our records. Try again, or reset your password.";
  }
  if (/email not confirmed/i.test(message)) {
    return "Please confirm your email first — check your inbox for the confirmation link.";
  }
  if (/user already registered/i.test(message)) {
    return "An account already exists for that email — try signing in instead.";
  }
  if (/password should be at least/i.test(message)) {
    return "Password must be at least 6 characters.";
  }
  if (/rate limit/i.test(message)) {
    return "Too many tries — please wait a few minutes and try again.";
  }
  return message;
}
