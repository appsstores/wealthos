import type { Account } from "../types/account";
import type { Transaction } from "../types/transaction";
import { tryNativeShareFile } from "./nativeBridge";

function csvCell(value: string | number): string {
  const text = String(value);
  // Quote when the value could break a row: comma, quote or newline.
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/** Transactions as a CSV file (date, type, category, note, account, amount). */
export function transactionsToCsv(
  transactions: Transaction[],
  accounts: Account[]
): string {
  const accountName = (id: string) =>
    accounts.find((a) => a.id === id)?.bank ?? id;
  const header = ["Date", "Type", "Category", "Note", "Account", "Amount (RM)"];
  const rows = [...transactions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t) => [
      t.date,
      t.type,
      t.category,
      t.note,
      accountName(t.accountId),
      t.amount.toFixed(2),
    ]);
  return [header, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

/** Trigger native Android Share Sheet when available, or browser download. */
export function downloadTextFile(
  filename: string,
  contents: string,
  mimeType = "text/csv;charset=utf-8"
): void {
  if (tryNativeShareFile(filename, contents, mimeType)) {
    return;
  }
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
