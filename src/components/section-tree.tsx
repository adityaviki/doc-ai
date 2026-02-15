"use client";

import { useState } from "react";
import type { Section } from "@/types/document";
import { cn } from "@/lib/utils";

interface SectionTreeProps {
  sections: Section[];
}

function SectionNode({ section, depth = 0 }: { section: Section; depth?: number }) {
  const [expanded, setExpanded] = useState(true);
  const hasSubsections = section.subsections.length > 0;

  return (
    <div className={cn("border-l-2 border-muted pl-4", depth > 0 && "mt-2")}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-left font-medium hover:text-primary"
      >
        {hasSubsections && (
          <span className="text-xs">{expanded ? "▼" : "▶"}</span>
        )}
        <span
          className={cn(
            section.level === 1 && "text-base",
            section.level === 2 && "text-sm",
            section.level >= 3 && "text-sm text-muted-foreground"
          )}
        >
          {section.title}
        </span>
      </button>
      {expanded && (
        <>
          {section.content && (
            <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
              {section.content}
            </p>
          )}
          {hasSubsections && (
            <div className="mt-2 space-y-1">
              {section.subsections.map((sub, i) => (
                <SectionNode key={i} section={sub} depth={depth + 1} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function SectionTree({ sections }: SectionTreeProps) {
  if (sections.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No sections identified.</p>
    );
  }

  return (
    <div className="space-y-3">
      {sections.map((section, i) => (
        <SectionNode key={i} section={section} />
      ))}
    </div>
  );
}
