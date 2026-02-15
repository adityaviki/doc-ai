"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ImageData } from "@/types/document";

interface ImageListProps {
  images: ImageData[];
}

export function ImageList({ images }: ImageListProps) {
  if (images.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No images found on this page.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {images.map((img, idx) => (
        <Card key={idx}>
          <CardContent className="space-y-2 pt-4">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{img.type}</Badge>
              <Badge variant="secondary">{img.position}</Badge>
            </div>
            <p className="text-sm">{img.description}</p>
            {img.caption && (
              <p className="text-xs text-muted-foreground italic">
                {img.caption}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
