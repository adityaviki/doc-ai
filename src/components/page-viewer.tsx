"use client";

import { usePage } from "@/hooks/use-document";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionTree } from "./section-tree";
import { DataTableView } from "./data-table-view";
import { ImageList } from "./image-list";
import { EntityBadges } from "./entity-badges";
import { RawTextView } from "./raw-text-view";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { PageContent } from "@/types/document";

interface PageViewerProps {
  documentId: string;
  pageNumber: number;
}

export function PageViewer({ documentId, pageNumber }: PageViewerProps) {
  const { page, loading, error } = usePage(documentId, pageNumber);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 p-4">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  if (!page) {
    return (
      <p className="text-sm text-muted-foreground">
        This page has not been scanned yet.
      </p>
    );
  }

  const content = page.content as PageContent;

  return (
    <Tabs defaultValue="summary" className="w-full">
      <TabsList className="flex-wrap">
        <TabsTrigger value="summary">Summary</TabsTrigger>
        <TabsTrigger value="raw-text">Raw Text</TabsTrigger>
        <TabsTrigger value="sections">Sections</TabsTrigger>
        <TabsTrigger value="tables">
          Tables{content.tables.length > 0 && ` (${content.tables.length})`}
        </TabsTrigger>
        <TabsTrigger value="images">
          Images{content.images.length > 0 && ` (${content.images.length})`}
        </TabsTrigger>
        <TabsTrigger value="entities">
          Entities{content.entities.length > 0 && ` (${content.entities.length})`}
        </TabsTrigger>
        <TabsTrigger value="all-data">All Data</TabsTrigger>
      </TabsList>

      <div className="mt-4">
        <TabsContent value="summary">
          <div className="rounded-lg border p-4">
            <p className="text-sm leading-relaxed">
              {page.summary || "No summary available."}
            </p>
          </div>
          {content.metadata && (
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span>Type: {content.metadata.dominantContentType}</span>
              {content.metadata.hasImages && <span>| Has images</span>}
              {content.metadata.hasTables && <span>| Has tables</span>}
              {content.metadata.hasCode && <span>| Has code</span>}
            </div>
          )}
          {content.footnotes.length > 0 && (
            <div className="mt-4">
              <h4 className="mb-2 text-sm font-medium">Footnotes</h4>
              <ul className="list-disc pl-4 text-sm text-muted-foreground">
                {content.footnotes.map((fn, i) => (
                  <li key={i}>{fn}</li>
                ))}
              </ul>
            </div>
          )}
          {content.codeBlocks.length > 0 && (
            <div className="mt-4">
              <h4 className="mb-2 text-sm font-medium">Code Blocks</h4>
              {content.codeBlocks.map((block, i) => (
                <div key={i} className="mt-2">
                  <span className="text-xs text-muted-foreground">
                    {block.language}
                  </span>
                  <pre className="mt-1 overflow-x-auto rounded-md bg-muted p-3 text-sm">
                    {block.code}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="raw-text">
          <RawTextView text={page.rawText} />
        </TabsContent>

        <TabsContent value="sections">
          <SectionTree sections={content.sections} />
        </TabsContent>

        <TabsContent value="tables">
          <DataTableView tables={content.tables} />
        </TabsContent>

        <TabsContent value="images">
          <ImageList images={content.images} />
          {content.charts.length > 0 && (
            <div className="mt-6">
              <h4 className="mb-2 text-sm font-medium">Charts</h4>
              <div className="space-y-2">
                {content.charts.map((chart, i) => (
                  <div key={i} className="rounded-md border p-3 text-sm">
                    <span className="font-medium">{chart.type}:</span>{" "}
                    {chart.description}
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="entities">
          <EntityBadges entities={content.entities} />
          {content.references.length > 0 && (
            <div className="mt-6">
              <h4 className="mb-2 text-sm font-medium">References</h4>
              <ul className="list-disc pl-4 text-sm text-muted-foreground">
                {content.references.map((ref, i) => (
                  <li key={i}>{ref}</li>
                ))}
              </ul>
            </div>
          )}
        </TabsContent>

        <TabsContent value="all-data">
          <ScrollArea className="h-[600px] rounded-md border p-4">
            <pre className="whitespace-pre-wrap text-xs">
              {JSON.stringify(content, null, 2)}
            </pre>
          </ScrollArea>
        </TabsContent>
      </div>
    </Tabs>
  );
}
