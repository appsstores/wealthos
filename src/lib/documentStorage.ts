import { WealthDocument } from "../types/document";

const DOCUMENTS_KEY = "wealthos_documents";

export function loadDocuments(): WealthDocument[] {
  if (typeof window === "undefined") {
    return [];
  }

  const saved = localStorage.getItem(DOCUMENTS_KEY);

  if (!saved) {
    return [];
  }

  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

export function saveDocuments(
  documents: WealthDocument[]
) {
  if (typeof window === "undefined") return;

  localStorage.setItem(
    DOCUMENTS_KEY,
    JSON.stringify(documents)
  );
}