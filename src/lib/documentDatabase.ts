import { openDB } from "idb";

const DB_NAME = "wealthos-db";
const STORE_NAME = "documents";

export const dbPromise = openDB(DB_NAME, 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      db.createObjectStore(STORE_NAME, {
        keyPath: "id",
      });
    }
  },
});

export async function saveDocument(document: {
  id: string;
  file: File;
}) {
  const db = await dbPromise;

  await db.put(STORE_NAME, document);
}

export async function loadDocuments() {
  const db = await dbPromise;

  return await db.getAll(STORE_NAME);
}

export async function deleteDocument(id: string) {
  const db = await dbPromise;

  await db.delete(STORE_NAME, id);
}

export async function clearDocuments() {
  const db = await dbPromise;

  await db.clear(STORE_NAME);
}