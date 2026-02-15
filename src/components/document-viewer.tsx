"use client";

import { useState } from "react";
import { useDocument } from "@/hooks/use-document";
import { PageNavigation } from "./page-navigation";
import { PageViewer } from "./page-viewer";
import { PageImage } from "./page-image";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface DocumentViewerProps {
  documentId: string;
}

export function DocumentViewer({ documentId }: DocumentViewerProps) {
  const { document, loading, error } = useDocument(documentId);
  const [currentPage, setCurrentPage] = useState(1);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="space-y-4">
        <Button variant="outline" asChild>
          <Link href="/">Back to Documents</Link>
        </Button>
        <div className="rounded-lg border border-destructive/50 p-4">
          <p className="text-sm text-destructive">
            {error || "Document not found"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/">Back</Link>
        </Button>
        <div>
          <h1 className="text-xl font-bold">{document.originalName}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline">{document.status}</Badge>
            <span className="text-sm text-muted-foreground">
              {document.totalPages} pages
            </span>
          </div>
        </div>
      </div>

      <Separator />

      {document.status !== "SCANNED" ? (
        <div className="rounded-lg border p-8 text-center">
          <p className="text-muted-foreground">
            This document has not been scanned yet. Go back and scan it first.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="sticky top-8 self-start overflow-auto max-h-[calc(100vh-4rem)]">
            <PageImage documentId={documentId} pageNumber={currentPage} />
          </div>

          <div className="space-y-6">
            <PageNavigation
              currentPage={currentPage}
              totalPages={document.totalPages}
              onPageChange={setCurrentPage}
            />

            <PageViewer documentId={documentId} pageNumber={currentPage} />
          </div>
        </div>
      )}
    </div>
  );
}
