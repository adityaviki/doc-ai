"use client";

import { useState, useEffect, useCallback } from "react";
import { DocumentCard } from "./document-card";
import { UploadDialog } from "./upload-dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface DocumentItem {
  id: string;
  originalName: string;
  fileSize: number;
  totalPages: number;
  status: string;
  errorMessage: string | null;
  uploadedAt: string;
  scannedPages: number;
}

export function DocumentList() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await fetch("/api/documents");
      const json = await res.json();
      if (res.ok) {
        setDocuments(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch documents:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Documents</h1>
        <UploadDialog onUploaded={fetchDocuments} />
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-lg" />
          ))}
        </div>
      ) : documents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <p className="text-lg font-medium">No documents yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload a PDF to get started
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              onStatusChange={fetchDocuments}
            />
          ))}
        </div>
      )}
    </div>
  );
}
