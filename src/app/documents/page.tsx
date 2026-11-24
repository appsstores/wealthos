"use client";

import AppShell from "../../components/AppShell";
import UploadZone from "../../components/documents/UploadZone";

export default function DocumentsPage() {
  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Documents</h1>

        <p className="mt-3 text-neutral-400">
          Upload statements, salary slips and financial documents.
        </p>

        <div className="mt-6 lg:mt-10">
          <UploadZone />
        </div>
      </div>
    </AppShell>
  );
}
