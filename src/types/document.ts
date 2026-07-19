export type DocumentStatus =
  | "Waiting"
  | "Processing"
  | "Ready"
  | "Imported"
  | "Rejected";

export interface AIResult {
  documentType?: string;
  institution?: string;
  account?: string;
  transactionsFound?: number;
  salaryDetected?: number;
  confidence?: number;
}

export interface WealthDocument {
  id: string;

  file: File;

  fileName: string;

  fileSize: number;

  fileType: string;

  uploadedAt: string;

  status: DocumentStatus;

  aiResult?: AIResult;
}