"use client";

import AppShell from "../../components/AppShell";
import AuthForm from "../../components/AuthForm";
import { useAuth } from "../../hooks/useAuth";

/** Sign up / sign in / forgot password. */
export default function AuthPage() {
  const auth = useAuth();

  return (
    <AppShell>
      <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center justify-center p-4 sm:p-6">
        <AuthForm auth={auth} />
      </div>
    </AppShell>
  );
}
