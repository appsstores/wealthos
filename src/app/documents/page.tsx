"use client";

import Sidebar from "../../components/Sidebar";
import UploadZone from "../../components/documents/UploadZone";

export default function DocumentsPage() {
  return (
    <main className="flex min-h-screen bg-black text-white">
      <Sidebar />

      <div className="flex-1 p-10">

        <h1 className="text-5xl font-bold">
          📄 Documents
        </h1>

        <p className="mt-3 text-neutral-400">
          Upload statements, salary slips and financial documents.
        </p>

        <div className="mt-10">
          <UploadZone />
        </div>

      </div>

    </main>
  );
}