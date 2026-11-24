/**
 * Type-safe bridge to WealthOS native Android capabilities exposed by
 * MainActivity.java (`window.WealthOSAndroid`), with graceful fallbacks
 * on Windows Electron and standard Web browsers.
 */

export interface NativeAndroidBridge {
  isNativeAndroid?: () => boolean;
  canUseBiometrics?: () => boolean;
  authenticateBiometric?: (callbackId: string) => void;
  purchaseLifetime?: (callbackId: string) => void;
  restorePurchases?: (callbackId: string) => void;
  showNotification?: (title: string, body: string, id: number) => void;
  shareTextFile?: (filename: string, content: string, mimeType: string) => boolean;
  updateWidget?: (netWorthText: string, safeTodayText: string) => void;
  hapticTap?: () => void;
}

type CallbackResult = {
  ok: boolean;
  restored?: boolean;
  message?: string;
};

declare global {
  interface Window {
    WealthOSAndroid?: NativeAndroidBridge;
    __wealthosNativeResolve?: (callbackId: string, jsonPayload: string) => void;
  }
}

const pendingCallbacks = new Map<string, (res: CallbackResult) => void>();

function ensureResolverRegistered() {
  if (typeof window === "undefined") return;
  if (!window.__wealthosNativeResolve) {
    window.__wealthosNativeResolve = (callbackId: string, jsonPayload: string) => {
      const resolver = pendingCallbacks.get(callbackId);
      if (!resolver) return;
      pendingCallbacks.delete(callbackId);
      try {
        resolver(JSON.parse(jsonPayload) as CallbackResult);
      } catch {
        resolver({ ok: false, message: "Invalid native response." });
      }
    };
  }
}

function callAsyncNative(
  invoker: (bridge: NativeAndroidBridge, callbackId: string) => void,
  fallbackMessage: string
): Promise<CallbackResult> {
  if (typeof window === "undefined" || !window.WealthOSAndroid) {
    return Promise.resolve({ ok: false, message: fallbackMessage });
  }
  ensureResolverRegistered();
  const callbackId = `cb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return new Promise<CallbackResult>((resolve) => {
    const timeout = setTimeout(() => {
      if (pendingCallbacks.has(callbackId)) {
        pendingCallbacks.delete(callbackId);
        resolve({ ok: false, message: "Operation timed out." });
      }
    }, 60_000);

    pendingCallbacks.set(callbackId, (res) => {
      clearTimeout(timeout);
      resolve(res);
    });

    try {
      invoker(window.WealthOSAndroid!, callbackId);
    } catch (err) {
      clearTimeout(timeout);
      pendingCallbacks.delete(callbackId);
      resolve({
        ok: false,
        message: err instanceof Error ? err.message : fallbackMessage,
      });
    }
  });
}

export function isNativeAndroid(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.WealthOSAndroid?.isNativeAndroid?.());
}

export function canUseBiometrics(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.WealthOSAndroid?.canUseBiometrics?.());
}

export function authenticateBiometric(): Promise<CallbackResult> {
  return callAsyncNative(
    (b, id) => b.authenticateBiometric?.(id),
    "Biometric unlock is available on Android devices."
  );
}

export function purchaseProLifetimeNative(): Promise<CallbackResult> {
  return callAsyncNative(
    (b, id) => b.purchaseLifetime?.(id),
    "Google Play Billing is only available in the Google Play Store Android app."
  );
}

export function restoreProPurchasesNative(): Promise<CallbackResult> {
  return callAsyncNative(
    (b, id) => b.restorePurchases?.(id),
    "Restore via Google Play is available on Android devices."
  );
}

export function triggerNativeNotification(
  title: string,
  body: string,
  id: number
): void {
  if (typeof window === "undefined") return;
  if (window.WealthOSAndroid?.showNotification) {
    window.WealthOSAndroid.showNotification(title, body, id);
    return;
  }
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(title, { body });
    } catch {
      // Ignore browser notification errors.
    }
  }
}

export function tryNativeShareFile(
  filename: string,
  content: string,
  mimeType: string
): boolean {
  if (typeof window === "undefined") return false;
  if (window.WealthOSAndroid?.shareTextFile) {
    return Boolean(
      window.WealthOSAndroid.shareTextFile(filename, content, mimeType)
    );
  }
  return false;
}

export function syncAndroidWidget(
  netWorthText: string,
  safeTodayText: string
): void {
  if (typeof window === "undefined") return;
  try {
    window.WealthOSAndroid?.updateWidget?.(netWorthText, safeTodayText);
  } catch {
    // Ignore non-Android environments.
  }
}

export function triggerHapticTap(): void {
  if (typeof window === "undefined") return;
  try {
    window.WealthOSAndroid?.hapticTap?.();
  } catch {
    // Ignore.
  }
}
