"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScanProgress } from "./scan-progress";
import { useScanProgress } from "@/hooks/use-scan-progress";
import { useEffect } from "react";

interface DocumentCardProps {
  document: {
    id: string;
    originalName: string;
    fileSize: number;
    totalPages: number;
    status: string;
    errorMessage: string | null;
    uploadedAt: string;
    scannedPages: number;
  };
  onStatusChange?: () => void;
}

const statusVariant: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  UPLOADED: "secondary",
  SCANNING: "default",
  SCANNED: "outline",
  FAILED: "destructive",
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentCard({ document: doc, onStatusChange }: DocumentCardProps) {
  const { progress, isScanning, startScanning, startPolling } =
    useScanProgress(doc.id);

  const currentStatus = progress?.status ?? doc.status;
  const scannedPages = progress?.scannedPages ?? doc.scannedPages;

  useEffect(() => {
    if (doc.status === "SCANNING") {
      startPolling();
    }
  }, [doc.status, startPolling]);

  useEffect(() => {
    if (
      progress &&
      (progress.status === "SCANNED" || progress.status === "FAILED")
    ) {
      onStatusChange?.();
    }
  }, [progress, onStatusChange]);

  const handleScan = async (e: React.MouseEvent) => {
    e.preventDefault();
    await startScanning();
  };

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-1 text-base">
            {doc.originalName}
          </CardTitle>
          <Badge variant={statusVariant[currentStatus] ?? "secondary"}>
            {currentStatus}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-4 text-sm text-muted-foreground">
          <span>{doc.totalPages} pages</span>
          <span>{formatFileSize(doc.fileSize)}</span>
        </div>

        {currentStatus === "SCANNING" && (
          <ScanProgress
            totalPages={doc.totalPages}
            scannedPages={scannedPages}
            status={currentStatus}
          />
        )}

        {doc.errorMessage && currentStatus === "FAILED" && (
          <p className="text-sm text-destructive">{doc.errorMessage}</p>
        )}

        <div className="flex gap-2">
          {(currentStatus === "UPLOADED" || currentStatus === "FAILED") && (
            <Button
              size="sm"
              onClick={handleScan}
              disabled={isScanning}
            >
              {currentStatus === "FAILED" ? "Retry Scan" : "Scan"}
            </Button>
          )}
          {currentStatus === "SCANNED" && (
            <Button size="sm" variant="outline" asChild>
              <Link href={`/documents/${doc.id}`}>View</Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
