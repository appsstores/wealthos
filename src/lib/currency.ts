export type CurrencyCode =
  | "MYR"
  | "USD"
  | "SGD"
  | "GBP"
  | "EUR"
  | "AUD"
  | "IDR"
  | "THB"
  | "PHP"
  | "INR"
  | "JPY";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  decimals: number;
}

export const CURRENCIES: CurrencyConfig[] = [
  { code: "MYR", symbol: "RM", label: "Malaysian Ringgit (RM)", decimals: 2 },
  { code: "USD", symbol: "$", label: "US Dollar ($)", decimals: 2 },
  { code: "SGD", symbol: "S$", label: "Singapore Dollar (S$)", decimals: 2 },
  { code: "GBP", symbol: "£", label: "British Pound (£)", decimals: 2 },
  { code: "EUR", symbol: "€", label: "Euro (€)", decimals: 2 },
  { code: "AUD", symbol: "A$", label: "Australian Dollar (A$)", decimals: 2 },
  { code: "IDR", symbol: "Rp", label: "Indonesian Rupiah (Rp)", decimals: 0 },
  { code: "THB", symbol: "฿", label: "Thai Baht (฿)", decimals: 2 },
  { code: "PHP", symbol: "₱", label: "Philippine Peso (₱)", decimals: 2 },
  { code: "INR", symbol: "₹", label: "Indian Rupee (₹)", decimals: 2 },
  { code: "JPY", symbol: "¥", label: "Japanese Yen (¥)", decimals: 0 },
];

const CURRENCY_MAP: Record<CurrencyCode, CurrencyConfig> = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c])
) as Record<CurrencyCode, CurrencyConfig>;

export function getCurrencyConfig(code: CurrencyCode): CurrencyConfig {
  return CURRENCY_MAP[code] ?? CURRENCY_MAP.MYR;
}

const CURRENCY_STORAGE_KEY = "wealthos_currency";
const PRIVACY_STORAGE_KEY = "wealthos_privacy_mode";

export function loadCurrencyCode(): CurrencyCode {
  if (typeof window === "undefined") return "MYR";
  const saved = localStorage.getItem(CURRENCY_STORAGE_KEY) as CurrencyCode | null;
  if (saved && saved in CURRENCY_MAP) return saved;
  return "MYR";
}

export function saveCurrencyCode(code: CurrencyCode): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CURRENCY_STORAGE_KEY, code);
}

export function loadPrivacyMode(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(PRIVACY_STORAGE_KEY) === "true";
}

export function savePrivacyMode(enabled: boolean): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PRIVACY_STORAGE_KEY, enabled ? "true" : "false");
}

/**
 * Format a numeric amount in the chosen currency.
 * When `hidden` is true, masks digits for public privacy mode.
 */
export function formatMoney(
  amount: number,
  code: CurrencyCode = "MYR",
  hidden = false
): string {
  const cfg = getCurrencyConfig(code);
  if (hidden) {
    return `${cfg.symbol} ••••`;
  }
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString(undefined, {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  });
  const sign = amount < 0 ? "-" : "";
  return `${sign}${cfg.symbol} ${formatted}`;
}
