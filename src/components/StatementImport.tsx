"use client";

import { useMemo, useRef, useState } from "react";
import Modal from "./Modal";
import { Account } from "../types/account";
import { Transaction } from "../types/transaction";
import { expenseCategories, incomeCategories } from "../data/categories";
import {
  ParsedRow,
  findDuplicates,
  guessCategory,
  parseStatementCsv,
  parseStatementText,
  rowsToTransactions,
} from "../lib/statementImport";
import { formatRM } from "../lib/finance";

interface StatementImportProps {
  open: boolean;
  accounts: Account[];
  transactions: Transaction[];
  /** Called with the confirmed transactions; the parent saves them. */
  onImport: (next: Transaction[]) => void;
  onClose: () => void;
}

interface PreviewRow extends ParsedRow {
  selected: boolean;
  duplicate: boolean;
  category: string;
}

/**
 * Import a bank statement (CSV or PDF) and turn its lines into
 * transactions. The file is read and parsed in the browser only —
 * it never leaves the device. PDF text is extracted with pdf.js.
 */
export default function StatementImport({
  open,
  accounts,
  transactions,
  onImport,
  onClose,
}: StatementImportProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [accountId, setAccountId] = useState(
    accounts.length > 0 ? accounts[0].id : ""
  );
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<PreviewRow[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);

  const selected = useMemo(() => rows.filter((r) => r.selected), [rows]);
  const total = useMemo(
    () => selected.reduce((sum, r) => sum + r.amount, 0),
    [selected]
  );

  function reset() {
    setRows([]);
    setStatus(null);
    setFileName("");
  }

  async function handleFile(file: File) {
    setParsing(true);
    setStatus(null);
    setFileName(file.name);
    try {
      let parsed: ParsedRow[] = [];
      if (/\.pdf$/i.test(file.name)) {
        const text = await extractPdfText(file);
        parsed = parseStatementText(text);
      } else {
        parsed = parseStatementCsv(await file.text());
      }
      if (parsed.length === 0) {
        setRows([]);
        setStatus(
          "No transactions found in this file. Try the CSV export from your bank — PDFs must be text-based, not a photo of the statement."
        );
        return;
      }
      const dups = findDuplicates(parsed, transactions);
      setRows(
        parsed.map((row, i) => ({
          ...row,
          duplicate: dups.has(i),
          selected: !dups.has(i),
          category: guessCategory(row.description, row.amount > 0),
        }))
      );
      setStatus(
        `${parsed.length} transaction${parsed.length === 1 ? "" : "s"} found` +
          (dups.size > 0
            ? ` — ${dups.size} already in WealthOS, left unticked.` : ".")
      );
    } catch (e) {
      setRows([]);
      setStatus(
        e instanceof Error && /worker/i.test(e.message)
          ? "Could not load the PDF reader (check your connection) — try the CSV export from your bank instead."
          : "Could not read this file. Try the CSV export from your bank."
      );
    } finally {
      setParsing(false);
    }
  }

  /** Extract the text of every page of a PDF, in the browser. */
  async function extractPdfText(file: File): Promise<string> {
    const pdfjs = await import("pdfjs-dist");
    // The worker is fetched from a CDN so the app bundle stays small.
    pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
    const data = new Uint8Array(await file.arrayBuffer());
    const pdf = await pdfjs.getDocument({ data }).promise;
    const chunks: string[] = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      chunks.push(
        content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ")
      );
    }
    return chunks.join("\n");
  }

  function toggleRow(index: number) {
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, selected: !r.selected } : r))
    );
  }

  function setRowCategory(index: number, category: string) {
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, category } : r))
    );
  }

  function importSelected() {
    if (!accountId || selected.length === 0) return;
    const next = rowsToTransactions(selected, accountId).map((t, i) => ({
      ...t,
      category: selected[i].category,
    }));
    onImport(next);
    reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      title="Import bank statement"
      subtitle="Drop in a CSV or PDF statement from your bank. It is read on your device only — nothing is uploaded."
      onClose={() => {
        reset();
        onClose();
      }}
    >
      <div className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-neutral-300">
            Account this statement belongs to
          </label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="w-full rounded-xl bg-neutral-800 p-4"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.bank} · {a.accountType}
              </option>
            ))}
          </select>
        </div>

        <div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.pdf,.txt"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={parsing}
            className="min-h-[52px] w-full rounded-xl border border-dashed border-neutral-600 px-4 py-3 font-semibold hover:bg-neutral-800 disabled:opacity-50"
          >
            {parsing
              ? "Reading file…"
              : fileName
                ? `📄 ${fileName} — pick another file`
                : "📄 Choose statement file (CSV or PDF)"}
          </button>
          <p className="mt-2 text-xs text-neutral-500">
            In Maybank2u / CIMB Clicks, export your statement as CSV — it
            works best. PDF statements work too when they contain real text.
          </p>
        </div>

        {status ? <p className="text-sm text-neutral-300">{status}</p> : null}

        {rows.length > 0 ? (
          <>
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {rows.map((row, i) => (
                <label
                  key={`${row.date}-${i}`}
                  className={`flex items-start gap-3 rounded-xl border p-3 ${
                    row.duplicate
                      ? "border-neutral-800 bg-neutral-900/60 opacity-60"
                      : "border-neutral-800 bg-neutral-900"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={row.selected}
                    onChange={() => toggleRow(i)}
                    className="mt-1 h-5 w-5 shrink-0 accent-green-600"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-sm font-medium">
                      {row.description}
                      {row.duplicate ? " · already imported" : ""}
                    </span>
                    <span className="mt-0.5 block text-xs text-neutral-400">
                      {row.date}
                    </span>
                    <select
                      value={row.category}
                      onChange={(e) => setRowCategory(i, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-2 w-full rounded-lg border border-neutral-700 bg-neutral-800 px-2 py-1.5 text-sm"
                    >
                      {(row.amount > 0
                        ? incomeCategories
                        : expenseCategories
                      ).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </span>
                  <span
                    className={`shrink-0 text-sm font-semibold ${
                      row.amount > 0 ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {row.amount > 0 ? "+" : "−"}
                    {formatRM(Math.abs(row.amount))}
                  </span>
                </label>
              ))}
            </div>

            <p className="text-sm text-neutral-300">
              {selected.length} selected · net {formatRM(total)}
            </p>
            <button
              type="button"
              onClick={importSelected}
              disabled={selected.length === 0 || !accountId}
              className="min-h-[52px] w-full rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500 disabled:opacity-50"
            >
              Import {selected.length} transaction
              {selected.length === 1 ? "" : "s"}
            </button>
          </>
        ) : null}
      </div>
    </Modal>
  );
}
