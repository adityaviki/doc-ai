"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface ScanProgress {
  status: string;
  totalPages: number;
  scannedPages: number;
  errorMessage: string | null;
}

export function useScanProgress(documentId: string | null) {
  const [progress, setProgress] = useState<ScanProgress | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsScanning(false);
  }, []);

  const poll = useCallback(async () => {
    if (!documentId) return;

    try {
      const res = await fetch(`/api/documents/${documentId}`);
      const json = await res.json();
      if (!res.ok) return;

      const doc = json.data;
      setProgress({
        status: doc.status,
        totalPages: doc.totalPages,
        scannedPages: doc.pages?.length ?? 0,
        errorMessage: doc.errorMessage,
      });

      if (doc.status === "SCANNED" || doc.status === "FAILED") {
        stopPolling();
      }
    } catch {
      // Continue polling on error
    }
  }, [documentId, stopPolling]);

  const startScanning = useCallback(async () => {
    if (!documentId) return;

    try {
      const res = await fetch(`/api/documents/${documentId}/scan`, {
        method: "POST",
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Failed to start scan");
      }

      setIsScanning(true);
      setProgress({
        status: "SCANNING",
        totalPages: progress?.totalPages ?? 0,
        scannedPages: 0,
        errorMessage: null,
      });

      // Start polling every 2 seconds
      intervalRef.current = setInterval(poll, 2000);
      // Initial poll
      poll();
    } catch (err) {
      console.error("Failed to start scan:", err);
    }
  }, [documentId, poll, progress?.totalPages]);

  // Start polling if document is already scanning
  const startPolling = useCallback(() => {
    if (intervalRef.current) return;
    setIsScanning(true);
    intervalRef.current = setInterval(poll, 2000);
    poll();
  }, [poll]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return { progress, isScanning, startScanning, startPolling, stopPolling };
}
