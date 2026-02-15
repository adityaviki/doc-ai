import type { DocumentStatus } from "@/generated/prisma/client";

export interface DocumentSummary {
  id: string;
  filename: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  totalPages: number;
  status: DocumentStatus;
  errorMessage: string | null;
  uploadedAt: string;
  scannedAt: string | null;
}

export interface DocumentDetail extends DocumentSummary {
  pages: PageSummary[];
}

export interface PageSummary {
  id: string;
  pageNumber: number;
  summary: string;
  scannedAt: string;
}

export interface PageDetail {
  id: string;
  documentId: string;
  pageNumber: number;
  rawText: string;
  summary: string;
  content: PageContent;
  scannedAt: string;
}

export interface PageContent {
  sections: Section[];
  tables: TableData[];
  images: ImageData[];
  lists: ListData[];
  headerFooter: HeaderFooter;
  metadata: PageMetadata;
  entities: Entity[];
  charts: ChartData[];
  footnotes: string[];
  codeBlocks: CodeBlock[];
  references: string[];
}

export interface Section {
  title: string;
  content: string;
  level: number;
  subsections: Section[];
}

export interface TableData {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ImageData {
  description: string;
  caption: string;
  type: string;
  position: string;
}

export interface ListData {
  type: "ordered" | "unordered";
  items: string[];
}

export interface HeaderFooter {
  header: string;
  footer: string;
}

export interface PageMetadata {
  pageNumber: number;
  hasImages: boolean;
  hasTables: boolean;
  hasCode: boolean;
  dominantContentType: string;
}

export interface Entity {
  name: string;
  type: "person" | "organization" | "date" | "location" | "number" | "other";
}

export interface ChartData {
  type: string;
  description: string;
}

export interface CodeBlock {
  language: string;
  code: string;
}
