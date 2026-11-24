"use client";

import { useEffect, useState } from "react";
import { Delete, Fingerprint, Lock, ShieldCheck } from "lucide-react";
import { useAppPreferences } from "../context/AppPreferencesContext";
import {
  authenticateBiometric,
  canUseBiometrics,
} from "../lib/nativeBridge";

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export default function PinLockOverlay() {
  const { locked, verifyAndUnlock, unlockWithBiometric } = useAppPreferences();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [bioAvailable, setBioAvailable] = useState(false);
  const [bioMsg, setBioMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!locked) return;
    const supported = canUseBiometrics();
    /* eslint-disable react-hooks/set-state-in-effect -- Query native Android
       BiometricPrompt capability when lock screen appears. */
    setBioAvailable(supported);
    setBioMsg(null);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [locked]);

  if (!locked) return null;

  async function triggerBiometric() {
    setBioMsg(null);
    const res = await authenticateBiometric();
    if (res.ok) {
      setPin("");
      unlockWithBiometric();
    } else if (res.message) {
      setBioMsg(res.message);
    }
  }

  async function pushDigit(d: string) {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    setError(false);

    if (next.length === 4) {
      const ok = await verifyAndUnlock(next);
      if (ok) {
        setPin("");
      } else {
        setError(true);
        setTimeout(() => {
          setPin("");
          setError(false);
        }, 450);
      }
    }
  }

  function backspace() {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 px-6 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Unlock WealthOS"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-lg shadow-emerald-950/50">
        <Lock className="h-8 w-8" />
      </div>

      <h1 className="mt-5 text-2xl font-bold tracking-tight text-white">
        WealthOS Locked
      </h1>
      <p className="mt-1.5 text-sm text-neutral-400">
        {error
          ? "Incorrect PIN — try again"
          : bioMsg ?? "Enter your 4-digit PIN to continue"}
      </p>

      <div className="mt-7 flex items-center gap-4">
        {[0, 1, 2, 3].map((i) => {
          const filled = i < pin.length;
          return (
            <span
              key={i}
              className={`h-4 w-4 rounded-full border-2 transition-all duration-150 ${
                error
                  ? "scale-110 border-rose-500 bg-rose-500"
                  : filled
                    ? "scale-110 border-emerald-400 bg-emerald-400"
                    : "border-neutral-600 bg-transparent"
              }`}
            />
          );
        })}
      </div>

      <div className="mt-9 grid w-full max-w-[270px] grid-cols-3 gap-3.5">
        {DIGITS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => void pushDigit(d)}
            className="flex h-16 items-center justify-center rounded-2xl border border-neutral-800 bg-neutral-900/90 text-2xl font-semibold text-white transition hover:border-neutral-700 active:scale-95 active:bg-neutral-800"
          >
            {d}
          </button>
        ))}

        {bioAvailable ? (
          <button
            type="button"
            onClick={() => void triggerBiometric()}
            aria-label="Unlock with Fingerprint or Face"
            className="flex h-16 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 transition hover:bg-emerald-500/25 active:scale-95"
          >
            <Fingerprint className="h-7 w-7" />
          </button>
        ) : (
          <div className="flex h-16 items-center justify-center text-neutral-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
        )}

        <button
          type="button"
          onClick={() => void pushDigit("0")}
          className="flex h-16 items-center justify-center rounded-2xl border border-neutral-800 bg-neutral-900/90 text-2xl font-semibold text-white transition hover:border-neutral-700 active:scale-95 active:bg-neutral-800"
        >
          0
        </button>

        <button
          type="button"
          onClick={backspace}
          aria-label="Backspace"
          className="flex h-16 items-center justify-center rounded-2xl border border-neutral-800 bg-neutral-900/60 text-neutral-300 transition hover:text-white active:scale-95 active:bg-neutral-800"
        >
          <Delete className="h-6 w-6" />
        </button>
      </div>

      {bioAvailable && (
        <button
          type="button"
          onClick={() => void triggerBiometric()}
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
        >
          <Fingerprint className="h-4 w-4" />
          Unlock with Fingerprint / Face
        </button>
      )}
    </div>
  );
}
