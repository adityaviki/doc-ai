"use client";

import { useState, useCallback } from "react";

interface UploadState {
  isUploading: boolean;
  error: string | null;
}

export function useUpload(onSuccess?: () => void) {
  const [state, setState] = useState<UploadState>({
    isUploading: false,
    error: null,
  });

  const upload = useCallback(
    async (file: File) => {
      setState({ isUploading: true, error: null });

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/documents/upload", {
          method: "POST",
          body: formData,
        });

        const json = await res.json();

        if (!res.ok) {
          throw new Error(json.error || "Upload failed");
        }

        setState({ isUploading: false, error: null });
        onSuccess?.();
        return json.data;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Upload failed";
        setState({ isUploading: false, error: message });
        return null;
      }
    },
    [onSuccess]
  );

  return { ...state, upload };
}
