"use client";

import { useRef, useState } from "react";

import UploadQueue from "./UploadQueue";

import { WealthDocument } from "../../types/document";

export default function UploadZone() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [documents, setDocuments] = useState<WealthDocument[]>([]);

  function chooseFiles() {
    inputRef.current?.click();
  }

  function handleFiles(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    if (!e.target.files) return;

    const uploaded: WealthDocument[] = Array.from(
      e.target.files
    ).map((file) => ({
      id: crypto.randomUUID(),

      file,

      fileName: file.name,

      fileSize: file.size,

      fileType: file.type,

      uploadedAt: new Date().toISOString(),

      status: "Waiting",

      aiResult: undefined,
    }));

    setDocuments((prev) => [...prev, ...uploaded]);

    e.target.value = "";
  }

  return (
    <>
      <div className="rounded-3xl border-2 border-dashed border-neutral-700 bg-neutral-900 p-20 text-center transition hover:border-green-500">

        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          onChange={handleFiles}
        />

        <div className="text-7xl">
          📤
        </div>

        <h2 className="mt-6 text-3xl font-bold">
          Drag & Drop Files Here
        </h2>

        <p className="mt-3 text-neutral-400">
          PDF • JPG • PNG • Screenshots • Photos
        </p>

        <button
          onClick={chooseFiles}
          className="mt-8 rounded-xl bg-green-600 px-8 py-4 font-semibold hover:bg-green-500"
        >
          Choose Files
        </button>

      </div>

      <UploadQueue
        documents={documents}
        setDocuments={setDocuments}
      />
    </>
  );
}