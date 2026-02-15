"use client";

import { Progress } from "@/components/ui/progress";

interface ScanProgressProps {
  totalPages: number;
  scannedPages: number;
  status: string;
}

export function ScanProgress({
  totalPages,
  scannedPages,
  status,
}: ScanProgressProps) {
  const percentage = totalPages > 0 ? (scannedPages / totalPages) * 100 : 0;

  if (status !== "SCANNING") return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Scanning...</span>
        <span className="font-medium">
          {scannedPages} / {totalPages} pages
        </span>
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  );
}
