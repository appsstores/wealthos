"use client";

import { WealthDocument } from "../../types/document";

interface ReviewPanelProps {
  document: WealthDocument | null;
}

export default function ReviewPanel({
  document,
}: ReviewPanelProps) {
  if (!document) {
    return (
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">

        <h2 className="text-2xl font-bold">
          🤖 Atlas AI Review
        </h2>

        <p className="mt-4 text-neutral-500">
          Select a document from the Upload Queue.
        </p>

      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">

      <h2 className="text-2xl font-bold">
        🤖 Atlas AI Review
      </h2>

      <p className="mt-2 text-neutral-400">
        Review extracted information before importing.
      </p>

      <div className="mt-8 space-y-4">

        <Info
          label="Document"
          value={document.fileName}
        />

        <Info
          label="Type"
          value={
            document.aiResult?.documentType ??
            "Unknown"
          }
        />

        <Info
          label="Institution"
          value={
            document.aiResult?.institution ??
            "Unknown"
          }
        />

        <Info
          label="Account"
          value={
            document.aiResult?.account ??
            "-"
          }
        />

        <Info
          label="Transactions"
          value={
            document.aiResult?.transactionsFound?.toString() ??
            "-"
          }
        />

        <Info
          label="Salary"
          value={
            document.aiResult?.salaryDetected
              ? `RM ${document.aiResult.salaryDetected.toLocaleString()}`
              : "-"
          }
        />

        <Info
          label="Confidence"
          value={
            document.aiResult?.confidence
              ? `${document.aiResult.confidence}%`
              : "-"
          }
        />

        <Info
          label="Status"
          value={document.status}
        />

        <Info
          label="Size"
          value={`${(document.fileSize / 1024).toFixed(1)} KB`}
        />

      </div>

      <div className="mt-8 flex gap-3">

        <button className="rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500">
          ✅ Approve
        </button>

        <button className="rounded-xl bg-yellow-600 px-5 py-3 font-semibold hover:bg-yellow-500">
          ✏ Edit
        </button>

        <button className="rounded-xl bg-red-600 px-5 py-3 font-semibold hover:bg-red-500">
          ❌ Reject
        </button>

      </div>

    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between border-b border-neutral-800 pb-3">

      <span className="text-neutral-400">
        {label}
      </span>

      <span className="font-medium text-right">
        {value}
      </span>

    </div>
  );
}