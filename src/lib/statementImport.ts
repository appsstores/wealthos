/**
 * Statement import — turn a bank statement (CSV or PDF) into WealthOS
 * transactions, entirely on the user's device. Nothing is uploaded:
 * CSV text is parsed in the browser and PDF text is extracted with
 * pdf.js in the browser.
 *
 * Malaysian banks differ in layout, so the parsers are heuristic:
 * - CSV: a header row is detected and columns are matched by name
 *   (Date / Description / Debit / Credit / Amount / Balance). Maybank
 *   and CIMB exports both use this shape. A headerless file is parsed
 *   positionally (date first, amounts last).
 * - PDF: each line with a date is a candidate row; the last number on
 *   the line is usually the running balance, the one before it the
 *   transaction amount. DR/CR markers decide the sign.
 */

import type { Transaction } from "../types/transaction";
import { expenseCategories, incomeCategories } from "../data/categories";

export interface ParsedRow {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  description: string;
  /** Signed: positive = money in, negative = money out. */
  amount: number;
  balance?: number;
}

/** Parse a CSV (or plain-text CSV-like) statement into rows. */
export function parseStatementCsv(text: string): ParsedRow[] {
  const lines = text
    .split(/\r\n|\r|\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const rows = lines.map(splitCsvLine);
  // Find the header row: it names a date column and an amount column.
  let headerIdx = -1;
  let cols: Record<string, number> = {};
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const found = matchColumns(rows[i]);
    if (found.date >= 0 && (found.debit >= 0 || found.credit >= 0 || found.amount >= 0)) {
      headerIdx = i;
      cols = found;
      break;
    }
  }

  const out: ParsedRow[] = [];
  const start = headerIdx >= 0 ? headerIdx + 1 : 0;
  for (let i = start; i < rows.length; i++) {
    const cells = rows[i];
    let date = "";
    let description = "";
    let amount: number | null = null;

    if (headerIdx >= 0) {
      date = parseDate(cells[cols.date] ?? "");
      description = cleanDescription(cells[cols.description] ?? "");
      const debit =
        cols.debit >= 0 ? (parseAmount(cells[cols.debit]) ?? 0) : null;
      const credit =
        cols.credit >= 0 ? (parseAmount(cells[cols.credit]) ?? 0) : null;
      if (debit !== null && credit !== null) {
        if (debit === 0 && credit === 0) continue;
        amount = credit - debit;
      } else if (cols.amount >= 0) {
        amount = parseAmount(cells[cols.amount]);
        if (amount !== null && /dr|debit|withdraw/i.test(cells[cols.amount] ?? "")) {
          amount = -Math.abs(amount);
        }
      }
    } else {
      // Headerless: first cell is a date, last numeric cells are amounts.
      date = parseDate(cells[0] ?? "");
      if (!date) continue;
      const numbers = cells
        .map(parseAmount)
        .filter((n): n is number => n !== null);
      if (numbers.length === 0) continue;
      amount = numbers[numbers.length - 1];
      description = cleanDescription(
        cells.slice(1, cells.length - 1).join(" ")
      );
    }

    if (!date || amount === null || amount === 0) continue;
    if (isBalanceRow(description)) continue;
    out.push({ date, description: description || "Statement transaction", amount });
  }
  return out;
}

/** Parse plain text extracted from a PDF statement into rows. */
export function parseStatementText(text: string): ParsedRow[] {
  const out: ParsedRow[] = [];
  for (const rawLine of text.split(/\r\n|\r|\n/)) {
    const line = rawLine.trim();
    if (!line || isBalanceRow(line)) continue;
    const dateMatch = line.match(
      /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4})\b/i
    );
    if (!dateMatch) continue;
    const date = parseDate(dateMatch[0]);
    if (!date) continue;

    const rest = line.slice(dateMatch.index! + dateMatch[0].length);
    const amounts = [...rest.matchAll(/\(?[\d,]+\.\d{2}\)?/g)].map((m) =>
      parseAmount(m[0])
    );
    if (amounts.length === 0) continue;
    // Last number is usually the running balance; the one before it is
    // the transaction. With a single number, it is the transaction.
    const amountRaw =
      amounts.length >= 2 ? amounts[amounts.length - 2] : amounts[0];
    if (amountRaw === null || amountRaw === 0) continue;

    const isCredit = /\bCR\b|credit|deposit|salary|refund/i.test(rest);
    const isDebit = /\bDR\b|debit|withdraw/i.test(rest);
    let amount = Math.abs(amountRaw);
    if (rest.includes("(") && rest.includes(")")) amount = -amount;
    else if (isDebit && !isCredit) amount = -amount;
    else if (!isCredit && !isDebit) amount = -amount; // most statement lines are spending

    const description = cleanDescription(
      rest
        .replace(/\(?[\d,]+\.\d{2}\)?/g, " ")
        .replace(/\b(CR|DR)\b/gi, " ")
        .replace(/\s+/g, " ")
    );
    if (!description) continue;
    out.push({ date, description, amount });
  }
  return out;
}

/** Guess a WealthOS category from a statement description. */
export function guessCategory(description: string, isIncome: boolean): string {
  const d = description.toUpperCase();
  const list = isIncome ? incomeCategories : expenseCategories;
  const match = (words: string[], category: string) =>
    words.some((w) => d.includes(w)) ? category : null;

  if (isIncome) {
    return (
      match(["SALARY", "PAYROLL", "GAJI", "WAGES"], "Salary") ??
      match(["BONUS"], "Bonus") ??
      match(["FREELANCE", "UPWORK", "FIVERR"], "Freelance") ??
      match(["DIVIDEND", "DIV"], "Dividend") ??
      match(["INTEREST", "PROFIT"], "Interest") ??
      match(["REFUND", "REIMBURSE"], "Refund") ??
      "Others"
    );
  }
  return (
    match(["MCDONALD", "KFC", "PIZZA", "STARBUCKS", "TEALIVE", "FAMILY MART", "7-ELEVEN", "7 ELEVEN", "RESTORAN", "RESTAURANT", "CAFE", "FOODPANDA", "GRABFOOD", "SHOPEEFOOD", "BURGER", "DOMINO"], "Food") ??
    match(["LOTUS", "GIANT", "AEON", "JAYA GROCER", "VILLAGE GROCER", "99 SPEEDMART", "SPEEDMART", "KK MART", "MYDIN", "NSK", "ECONSAVE", "GROCER", "SUPERMARKET"], "Groceries") ??
    match(["SHELL", "PETRONAS", "PETRON", "BHPETROL", "CALTEX", "FUEL", "PETROL"], "Fuel") ??
    match(["GRAB", "RAPIDKL", "TOUCH N GO", "TOUCH 'N GO", "TNG", "LRT", "MRT", "KTM", "PARKING", "TOLL", "PLUS", "TAXI"], "Transport") ??
    match(["SHOPEE", "LAZADA", "ZALORA", "IKEA", "MR DIY", "MRDIY", "DECATHLON", "UNIQLO", "H&M", "SHOPPING"], "Shopping") ??
    match(["TNB", "TENAGA", "SYABAS", "AIR SELANGOR", "UNIFI", "MAXIS", "CELCOM", "DIGI", "UMOBILE", "ASTRO", "INDAH WATER", "TM ", "TELEKOM"], "Bills") ??
    match(["NETFLIX", "SPOTIFY", "YOUTUBE", "DISNEY", "APPLE.COM", "GOOGLE ", "PRIME VIDEO"], "Subscriptions") ??
    match(["GSC", "TGV", "CINEMA", "STEAM", "PLAYSTATION", "XBOX"], "Entertainment") ??
    match(["PHARMACY", "CLINIC", "HOSPITAL", "GUARDIAN", "WATSONS", "CARING", "DENTAL"], "Healthcare") ??
    match(["INSURANCE", "TAKAFUL", "PRUDENTIAL", "AIA", "GREAT EASTERN", "ALLIANZ"], "Insurance") ??
    match(["AIRASIA", "MALAYSIA AIRLINES", "MAS ", "AGODA", "BOOKING.COM", "HOTEL", "AIRBNB"], "Travel") ??
    match(["SCHOOL", "UNIVERSITY", "COLLEGE", "COURSERA", "UDEMY", "TUITION"], "Education") ??
    match(["FLORIST", "GIFT"], "Gifts") ??
    "Others"
  );
}

/** Convert parsed rows into Transactions for one account. */
export function rowsToTransactions(
  rows: ParsedRow[],
  accountId: string
): Transaction[] {
  return rows.map((row) => {
    const isIncome = row.amount > 0;
    return {
      id: crypto.randomUUID(),
      type: isIncome ? "Income" : "Expense",
      accountId,
      category: guessCategory(row.description, isIncome),
      amount: Math.abs(Math.round(row.amount * 100) / 100),
      note: row.description,
      date: row.date,
    };
  });
}

/**
 * Indexes of rows that already exist as transactions (same date, same
 * amount, similar description), so the preview can leave them unticked.
 */
export function findDuplicates(
  rows: ParsedRow[],
  existing: Transaction[]
): Set<number> {
  const dup = new Set<number>();
  const norm = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 14);
  rows.forEach((row, i) => {
    const hit = existing.some(
      (t) =>
        t.date === row.date &&
        Math.abs(t.amount - Math.abs(row.amount)) < 0.01 &&
        (norm(t.note) === norm(row.description) ||
          norm(t.note).startsWith(norm(row.description).slice(0, 8)) ||
          norm(row.description).startsWith(norm(t.note).slice(0, 8)))
    );
    if (hit) dup.add(i);
  });
  return dup;
}

/* ---------- helpers ---------- */

/** Split one CSV line, honouring quoted fields. */
function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (ch === "," && !quoted) {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function matchColumns(header: string[]): Record<string, number> {
  const find = (re: RegExp) =>
    header.findIndex((h) => re.test(h.replace(/"/g, "")));
  // Description must be checked before the generic "transaction" word,
  // or "Transaction Date" would win the description column.
  const description =
    find(/desc/i) >= 0
      ? find(/desc/i)
      : find(/narration|particular|details/i) >= 0
        ? find(/narration|particular|details/i)
        : find(/transaction/i);
  return {
    date: find(/date/i),
    description,
    debit: find(/debit|withdraw|money out|dr\b/i),
    credit: find(/credit|deposit|money in|cr\b/i),
    amount: find(/^amount|transaction amount|value/i),
    balance: find(/balance/i),
  };
}

/** "24/11/2026", "24-11-26", "2026-11-24", "24 Nov 2026" -> YYYY-MM-DD. */
export function parseDate(raw: string): string {
  const s = raw.trim();
  if (!s) return "";
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return iso(m[1], m[2], m[3]);
  m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (m) {
    const year = m[3].length === 2 ? `20${m[3]}` : m[3];
    return iso(year, m[2], m[1]);
  }
  m = s.match(
    /^(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})$/i
  );
  if (m) {
    const months: Record<string, string> = {
      jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
      jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
    };
    return iso(m[3], months[m[2].toLowerCase()], m[1]);
  }
  return "";
}

function iso(year: string, month: string, day: string): string {
  const y = Number(year);
  const mo = Number(month);
  const d = Number(day);
  if (!y || mo < 1 || mo > 12 || d < 1 || d > 31) return "";
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** "RM 1,234.56", "(100.00)", "-50.00" -> number. Null when not a number. */
function parseAmount(raw: string | undefined): number | null {
  if (raw === undefined) return null;
  let s = raw.replace(/[Rr][Mm]\s?/g, "").replace(/,/g, "").trim();
  if (!s) return null;
  const negative = /^\(.*\)$/.test(s) || s.startsWith("-");
  s = s.replace(/[()\-+]/g, "");
  const n = Number(s);
  if (isNaN(n)) return null;
  return negative ? -Math.abs(n) : n;
}

function cleanDescription(s: string): string {
  return s
    .replace(/["']/g, "")
    .replace(/\s+/g, " ")
    .replace(/^(TO|FROM|TRF|IBG|IBFT)\s+/i, "")
    .trim()
    .slice(0, 120);
}

function isBalanceRow(description: string): boolean {
  return /balance b\/f|opening balance|closing balance|balance brought|balance carried/i.test(
    description
  );
}
