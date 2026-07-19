"use client";

import { WealthDocument } from "../../types/document";

interface DocumentCardProps {
  document: WealthDocument;
  onSelect: (document: WealthDocument) => void;
}

export default function DocumentCard({
  document,
  onSelect,
}: DocumentCardProps) {
  function getIcon() {
    if (document.fileType.includes("pdf")) return "📕";
    if (document.fileType.includes("image")) return "🖼️";
    return "📄";
  }

  function getStatusBadge() {
    switch (document.status) {
      case "Waiting":
        return (
          <span className="rounded-full bg-yellow-500/20 px-3 py-1 text-sm font-semibold text-yellow-400">
            🟡 Waiting
          </span>
        );

      case "Processing":
        return (
          <span className="rounded-full bg-sky-500/20 px-3 py-1 text-sm font-semibold text-sky-400">
            🔵 Processing
          </span>
        );

      case "Ready":
        return (
          <span className="rounded-full bg-green-500/20 px-3 py-1 text-sm font-semibold text-green-400">
            🟢 Ready
          </span>
        );

      case "Imported":
        return (
          <span className="rounded-full bg-purple-500/20 px-3 py-1 text-sm font-semibold text-purple-400">
            ✅ Imported
          </span>
        );

      case "Rejected":
        return (
          <span className="rounded-full bg-red-500/20 px-3 py-1 text-sm font-semibold text-red-400">
            ❌ Rejected
          </span>
        );
    }
  }

  return (
    <div
      onClick={() => onSelect(document)}
      className="cursor-pointer rounded-xl border border-neutral-800 bg-neutral-800/60 p-4 transition hover:border-green-500 hover:bg-neutral-800"
    >
      <div className="flex items-center justify-between">

        <div className="flex items-center gap-4">

          <div className="text-4xl">
            {getIcon()}
          </div>

          <div>

            <h3 className="font-semibold">
              {document.fileName}
            </h3>

            <p className="text-sm text-neutral-400">
              {(document.fileSize / 1024).toFixed(1)} KB
            </p>

          </div>

        </div>

        {getStatusBadge()}

      </div>
    </div>
  );
}