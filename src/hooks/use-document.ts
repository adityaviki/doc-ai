"use client";

import { useState, useEffect, useCallback } from "react";
import type { PageContent } from "@/types/document";

interface DocumentData {
  id: string;
  filename: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  totalPages: number;
  status: string;
  errorMessage: string | null;
  uploadedAt: string;
  scannedAt: string | null;
  pages: {
    id: string;
    pageNumber: number;
    summary: string;
    scannedAt: string;
  }[];
}

interface PageData {
  id: string;
  documentId: string;
  pageNumber: number;
  rawText: string;
  summary: string;
  content: PageContent;
  scannedAt: string;
}

export function useDocument(id: string) {
  const [document, setDocument] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDocument = useCallback(async () => {
    try {
      const res = await fetch(`/api/documents/${id}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setDocument(json.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load document");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDocument();
  }, [fetchDocument]);

  return { document, loading, error, refetch: fetchDocument };
}

export function usePage(documentId: string, pageNumber: number) {
  const [page, setPage] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pageNumber < 1) return;

    setLoading(true);
    fetch(`/api/documents/${documentId}/pages/${pageNumber}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        setPage(json.data);
        setError(null);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load page");
        setPage(null);
      })
      .finally(() => setLoading(false));
  }, [documentId, pageNumber]);

  return { page, loading, error };
}
