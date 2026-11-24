import type { Account } from "../types/account";
import { parseNaturalEntry, type ParsedQuickEntry } from "./naturalLanguage";

export interface ReceiptScanResult {
  rawText: string;
  parsed: ParsedQuickEntry;
  detectedDate?: string;
}

/**
 * Extract the most likely grand total from OCR receipt / DuitNow QR text.
 * Prioritizes lines with TOTAL / GRAND TOTAL / AMOUNT / PAID / RM.
 */
function extractReceiptTotal(text: string): number | null {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Pass 1: Look for explicit total / paid / DuitNow amount lines (bottom-up).
  const totalRegex =
    /(?:grand\s*total|net\s*total|total\s*due|total\s*paid|amount\s*paid|total|amount|duitnow|payment)\D{0,18}(?:rm|myr|\$|sgd)?\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})|\d+\.\d{2})/i;
  for (let i = lines.length - 1; i >= 0; i--) {
    const m = lines[i].match(totalRegex);
    if (m) {
      const val = Number(m[1].replace(/,/g, ""));
      if (!isNaN(val) && val > 0) return val;
    }
  }

  // Pass 2: Look for explicit RM xx.xx amounts and pick the largest reasonable one.
  const rmMatches = [
    ...text.matchAll(/(?:rm|myr)\s*(\d{1,3}(?:,\d{3})*\.\d{2}|\d+\.\d{2})/gi),
  ]
    .map((m) => Number(m[1].replace(/,/g, "")))
    .filter((n) => !isNaN(n) && n > 0 && n < 500_000);
  if (rmMatches.length > 0) {
    return Math.max(...rmMatches);
  }

  // Pass 3: Any decimal monetary value xx.xx
  const decMatches = [...text.matchAll(/\b(\d{1,5}\.\d{2})\b/g)]
    .map((m) => Number(m[1]))
    .filter((n) => !isNaN(n) && n > 0 && n < 500_000);
  if (decMatches.length > 0) {
    return Math.max(...decMatches);
  }

  return null;
}

/** Extract YYYY-MM-DD date from receipt text if present. */
function extractReceiptDate(text: string): string | undefined {
  // YYYY-MM-DD
  const iso = text.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (iso) {
    const [, y, m, d] = iso;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  // DD/MM/YYYY or DD-MM-YYYY (standard Malaysia receipt format)
  const dmy = text.match(/\b(\d{1,2})[-/](\d{1,2})[-/](20\d{2})\b/);
  if (dmy) {
    const [, d, m, y] = dmy;
    if (Number(m) >= 1 && Number(m) <= 12 && Number(d) >= 1 && Number(d) <= 31) {
      return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    }
  }
  return undefined;
}

/** Pick a clean merchant name from the first meaningful lines of a receipt. */
function extractMerchantLine(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 3 && !/^(tax\s*invoice|receipt|welcome|date|time|tel|no\.|reg)/i.test(l));
  return lines[0]?.slice(0, 60) ?? "Scanned receipt";
}

/**
 * Run on-device OCR on a receipt photo or DuitNow QR screenshot using tesseract.js.
 */
export async function scanReceiptImage(
  file: File,
  accounts: Account[],
  onProgress?: (pct: number) => void
): Promise<ReceiptScanResult> {
  const Tesseract = await import("tesseract.js");
  const result = await Tesseract.recognize(file, "eng", {
    logger: (m) => {
      if (m.status === "recognizing text" && typeof m.progress === "number") {
        onProgress?.(Math.round(m.progress * 100));
      }
    },
  });

  const rawText = result.data.text ?? "";
  const total = extractReceiptTotal(rawText);
  const merchant = extractMerchantLine(rawText);
  const detectedDate = extractReceiptDate(rawText);

  const nlBase = parseNaturalEntry(`${merchant} ${rawText.slice(0, 260)}`, accounts);
  const parsed: ParsedQuickEntry = {
    type: nlBase?.type ?? "Expense",
    amount: total ?? nlBase?.amount ?? null,
    category: nlBase?.category ?? "Food",
    accountId: nlBase?.accountId ?? accounts[0]?.id ?? null,
    note: merchant,
    taxReliefTag: nlBase?.taxReliefTag,
  };

  return { rawText, parsed, detectedDate };
}
