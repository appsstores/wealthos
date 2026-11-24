"use client";

import { useEffect, useState } from "react";

import { WealthDocument } from "../../types/document";

import DocumentCard from "./DocumentCard";
import ReviewPanel from "./ReviewPanel";

interface UploadQueueProps {
  documents: WealthDocument[];
  setDocuments: React.Dispatch<
    React.SetStateAction<WealthDocument[]>
  >;
}

export default function UploadQueue({
  documents,
  setDocuments,
}: UploadQueueProps) {
  const [selectedDocument, setSelectedDocument] =
    useState<WealthDocument | null>(null);

  useEffect(() => {
    if (documents.length === 0) return;

    const waiting = documents.filter(
      (d) => d.status === "Waiting"
    );

    if (waiting.length === 0) return;

    waiting.forEach((doc) => {
      setTimeout(() => {
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === doc.id
              ? {
                  ...d,
                  status: "Processing",
                }
              : d
          )
        );
      }, 1000);

      setTimeout(() => {
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === doc.id
              ? {
                  ...d,
                  status: "Ready",
                  aiResult: {
                    documentType: "Unknown",
                    institution: "Unknown",
                    account: "-",
                    transactionsFound: 0,
                    salaryDetected: 0,
                    confidence: 100,
                  },
                }
              : d
          )
        );
      }, 3000);
    });
  }, [documents, setDocuments]);

  useEffect(() => {
    if (!selectedDocument) return;

    const updated = documents.find(
      (d) => d.id === selectedDocument.id
    );

    if (updated && updated !== selectedDocument) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedDocument(updated);
    }
  }, [documents, selectedDocument]);

  return (
    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">

      <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">

        <div className="flex items-center justify-between">

          <h2 className="text-2xl font-bold">
            Upload Queue
          </h2>

          <span className="rounded-full bg-neutral-800 px-3 py-1 text-sm">
            {documents.length} file
            {documents.length !== 1 ? "s" : ""}
          </span>

        </div>

        {documents.length === 0 ? (

          <div className="mt-10 text-center text-neutral-500">

            No uploaded documents.

          </div>

        ) : (

          <div className="mt-6 space-y-4">

            {documents.map((document) => (

              <DocumentCard
                key={document.id}
                document={document}
                onSelect={setSelectedDocument}
              />

            ))}

          </div>

        )}

      </div>

      <ReviewPanel
        document={selectedDocument}
      />

    </div>
  );
}