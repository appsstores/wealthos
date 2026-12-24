"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  type CurrencyCode,
  formatMoney,
  getCurrencyConfig,
  loadCurrencyCode,
  loadPrivacyMode,
  saveCurrencyCode,
  savePrivacyMode,
} from "../lib/currency";
import { setActiveFormatOptions } from "../lib/finance";

const PIN_HASH_KEY = "wealthos_pin_hash";
const PRO_UNLOCKED_KEY = "wealthos_pro_lifetime";
const ANDROID_TESTER_KEY = "wealthos_android_tester_build";

async function sha256Hex(value: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(`wealthos-pin-v1:${value}`);
    const digest = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback for non-secure local contexts where crypto.subtle is unavailable.
  let hash = 2166136261;
  const input = `wealthos-pin-v1:${value}`;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16)}`;
}

export interface AppPreferencesContextValue {
  currency: CurrencyCode;
  currencySymbol: string;
  setCurrency: (code: CurrencyCode) => void;
  privacyMode: boolean;
  togglePrivacyMode: () => void;
  setPrivacyMode: (enabled: boolean) => void;
  formatAmount: (amount: number) => string;
  // App PIN Lock
  hasPin: boolean;
  locked: boolean;
  setPin: (pin: string) => Promise<void>;
  clearPin: () => void;
  verifyAndUnlock: (pin: string) => Promise<boolean>;
  unlockWithBiometric: () => void;
  lockNow: () => void;
  // Global Quick-Add Transaction Modal
  quickAddOpen: boolean;
  openQuickAdd: () => void;
  closeQuickAdd: () => void;
  // One-Time Lifetime Pro Unlock
  isPro: boolean;
  unlockProLifetime: (source?: string) => void;
  setCloudProStatus: (active: boolean) => void;
  // Connectivity status
  isOnline: boolean;
}

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(
  null
);

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("MYR");
  const [privacyMode, setPrivacyModeState] = useState(false);
  const [pinHash, setPinHash] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [localPro, setLocalPro] = useState(false);
  const [cloudPro, setCloudPro] = useState(false);
  const [testerPro, setTesterPro] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  const isPro = localPro || cloudPro || testerPro;
  // Non-Pro users are restricted to Malaysian Ringgit (MYR).
  const effectiveCurrency: CurrencyCode = isPro ? currency : "MYR";

  useEffect(() => {
    const savedCurrency = loadCurrencyCode();
    const savedPrivacy = loadPrivacyMode();
    const savedPin = localStorage.getItem(PIN_HASH_KEY);
    const savedPro = localStorage.getItem(PRO_UNLOCKED_KEY) === "true";

    setActiveFormatOptions({
      currency: savedPro ? savedCurrency : "MYR",
      hidden: savedPrivacy,
    });
    /* eslint-disable react-hooks/set-state-in-effect -- Hydrating client
       preferences from localStorage after SSR mount. */
    setCurrencyState(savedCurrency);
    setPrivacyModeState(savedPrivacy);
    setPinHash(savedPin);
    setLocked(Boolean(savedPin));
    setLocalPro(savedPro);
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    /* eslint-enable react-hooks/set-state-in-effect */

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    // The Play closed-test Android shell identifies itself once. Tester
    // Premium is time-boxed by a remote config file so it ends after the
    // closed-testing period and never becomes a lifetime unlock.
    const params = new URLSearchParams(window.location.search);
    if (params.get("wealthosAndroidTester") === "1") {
      localStorage.setItem(ANDROID_TESTER_KEY, "true");
    }
    if (localStorage.getItem(ANDROID_TESTER_KEY) === "true") {
      fetch("/tester-premium.json", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((config: { enabled?: boolean; expiresAt?: string | null } | null) => {
          const expiresAt = config?.expiresAt ? Date.parse(config.expiresAt) : NaN;
          setTesterPro(Boolean(config?.enabled && Number.isFinite(expiresAt) && Date.now() < expiresAt));
        })
        .catch(() => setTesterPro(false));
    }

    // Open Quick Log directly when launched from Android Home Screen Widget (?quickadd=1).
    if (params.get("quickadd") === "1") {
      setQuickAddOpen(true);
    }

    // Re-lock when returning to the app after >60s in background.
    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
      } else if (
        document.visibilityState === "visible" &&
        hiddenAt > 0 &&
        Date.now() - hiddenAt > 60_000 &&
        localStorage.getItem(PIN_HASH_KEY)
      ) {
        setLocked(true);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const setCurrency = useCallback(
    (code: CurrencyCode) => {
      if (!isPro && code !== "MYR") return;
      saveCurrencyCode(code);
      setActiveFormatOptions({ currency: code });
      setCurrencyState(code);
    },
    [isPro]
  );

  const setPrivacyMode = useCallback((enabled: boolean) => {
    savePrivacyMode(enabled);
    setActiveFormatOptions({ hidden: enabled });
    setPrivacyModeState(enabled);
  }, []);

  const togglePrivacyMode = useCallback(() => {
    setPrivacyModeState((prev) => {
      const next = !prev;
      savePrivacyMode(next);
      setActiveFormatOptions({ hidden: next });
      return next;
    });
  }, []);

  const formatAmount = useCallback(
    (amount: number) => formatMoney(amount, effectiveCurrency, privacyMode),
    [effectiveCurrency, privacyMode]
  );

  const setPin = useCallback(async (pin: string) => {
    const hashed = await sha256Hex(pin);
    localStorage.setItem(PIN_HASH_KEY, hashed);
    setPinHash(hashed);
    setLocked(false);
  }, []);

  const clearPin = useCallback(() => {
    localStorage.removeItem(PIN_HASH_KEY);
    setPinHash(null);
    setLocked(false);
  }, []);

  const verifyAndUnlock = useCallback(
    async (pin: string) => {
      if (!pinHash) {
        setLocked(false);
        return true;
      }
      const hashed = await sha256Hex(pin);
      if (hashed === pinHash) {
        setLocked(false);
        return true;
      }
      return false;
    },
    [pinHash]
  );

  const unlockWithBiometric = useCallback(() => {
    setLocked(false);
  }, []);

  const lockNow = useCallback(() => {
    if (pinHash) setLocked(true);
  }, [pinHash]);

  const openQuickAdd = useCallback(() => setQuickAddOpen(true), []);
  const closeQuickAdd = useCallback(() => setQuickAddOpen(false), []);

  const unlockProLifetime = useCallback((source = "lifetime") => {
    localStorage.setItem(PRO_UNLOCKED_KEY, "true");
    localStorage.setItem("wealthos_pro_source", source);
    setLocalPro(true);
  }, []);

  const setCloudProStatus = useCallback(
    (active: boolean) => {
      setCloudPro(active);
      setActiveFormatOptions({
        currency: active || localPro ? currency : "MYR",
      });
    },
    [currency, localPro]
  );

  const currencySymbol = getCurrencyConfig(effectiveCurrency).symbol;

  const value = useMemo<AppPreferencesContextValue>(
    () => ({
      currency: effectiveCurrency,
      currencySymbol,
      setCurrency,
      privacyMode,
      togglePrivacyMode,
      setPrivacyMode,
      formatAmount,
      hasPin: Boolean(pinHash),
      locked,
      setPin,
      clearPin,
      verifyAndUnlock,
      unlockWithBiometric,
      lockNow,
      quickAddOpen,
      openQuickAdd,
      closeQuickAdd,
      isPro,
      unlockProLifetime,
      setCloudProStatus,
      isOnline,
    }),
    [
      effectiveCurrency,
      currencySymbol,
      setCurrency,
      privacyMode,
      togglePrivacyMode,
      setPrivacyMode,
      formatAmount,
      pinHash,
      locked,
      setPin,
      clearPin,
      verifyAndUnlock,
      unlockWithBiometric,
      lockNow,
      quickAddOpen,
      openQuickAdd,
      closeQuickAdd,
      isPro,
      unlockProLifetime,
      setCloudProStatus,
      isOnline,
    ]
  );

  return (
    <AppPreferencesContext.Provider value={value}>
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function useAppPreferences(): AppPreferencesContextValue {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error(
      "useAppPreferences must be used within an AppPreferencesProvider"
    );
  }
  return ctx;
}
