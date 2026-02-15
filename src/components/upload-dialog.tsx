"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { UploadDropzone } from "./upload-dropzone";
import { useUpload } from "@/hooks/use-upload";

interface UploadDialogProps {
  onUploaded: () => void;
}

export function UploadDialog({ onUploaded }: UploadDialogProps) {
  const [open, setOpen] = useState(false);
  const { isUploading, error, upload } = useUpload(() => {
    setOpen(false);
    onUploaded();
  });

  const handleFileSelect = async (file: File) => {
    await upload(file);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Upload PDF</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload PDF Document</DialogTitle>
        </DialogHeader>
        <div className="relative py-4">
          <UploadDropzone
            onFileSelect={handleFileSelect}
            disabled={isUploading}
          />
          {isUploading && (
            <p className="mt-3 text-center text-sm text-muted-foreground">
              Uploading...
            </p>
          )}
          {error && (
            <p className="mt-3 text-center text-sm text-destructive">{error}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
