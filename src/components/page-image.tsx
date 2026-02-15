"use client";

import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface PageImageProps {
  documentId: string;
  pageNumber: number;
}

export function PageImage({ documentId, pageNumber }: PageImageProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const src = `/api/documents/${documentId}/pages/${pageNumber}/image`;

  return (
    <div className="rounded-lg border shadow-sm overflow-hidden bg-muted/30">
      {loading && !error && (
        <Skeleton className="w-full aspect-[8.5/11]" />
      )}
      {error ? (
        <div className="w-full aspect-[8.5/11] flex items-center justify-center text-sm text-muted-foreground">
          Failed to load page image
        </div>
      ) : (
        <img
          key={src}
          src={src}
          alt={`Page ${pageNumber}`}
          className={`w-full h-auto ${loading ? "hidden" : "block"}`}
          onLoad={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setError(true);
          }}
        />
      )}
    </div>
  );
}
