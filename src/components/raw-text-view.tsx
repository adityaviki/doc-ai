"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface RawTextViewProps {
  text: string;
}

export function RawTextView({ text }: RawTextViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!text) {
    return (
      <p className="text-sm text-muted-foreground">
        No text extracted from this page.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={handleCopy}>
          {copied ? "Copied!" : "Copy"}
        </Button>
      </div>
      <ScrollArea className="h-[500px] rounded-md border p-4">
        <pre className="whitespace-pre-wrap text-sm">{text}</pre>
      </ScrollArea>
    </div>
  );
}
