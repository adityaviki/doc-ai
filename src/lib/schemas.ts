import { z } from "zod";

export const sectionSchema: z.ZodType<{
  title: string;
  content: string;
  level: number;
  subsections: {
    title: string;
    content: string;
    level: number;
    subsections: unknown[];
  }[];
}> = z.object({
  title: z.string(),
  content: z.string(),
  level: z.number(),
  subsections: z.lazy(() => z.array(sectionSchema)),
});

export const tableSchema = z.object({
  title: z.string(),
  headers: z.array(z.string()),
  rows: z.array(z.array(z.string())),
});

export const imageSchema = z.object({
  description: z.string(),
  caption: z.string(),
  type: z.string(),
  position: z.string(),
});

export const listSchema = z.object({
  type: z.enum(["ordered", "unordered"]),
  items: z.array(z.string()),
});

export const headerFooterSchema = z.object({
  header: z.string(),
  footer: z.string(),
});

export const metadataSchema = z.object({
  pageNumber: z.number(),
  hasImages: z.boolean(),
  hasTables: z.boolean(),
  hasCode: z.boolean(),
  dominantContentType: z.string(),
});

export const entitySchema = z.object({
  name: z.string(),
  type: z.enum(["person", "organization", "date", "location", "number", "other"]),
});

export const chartSchema = z.object({
  type: z.string(),
  description: z.string(),
});

export const codeBlockSchema = z.object({
  language: z.string(),
  code: z.string(),
});

export const pageContentSchema = z.object({
  sections: z.array(sectionSchema),
  tables: z.array(tableSchema),
  images: z.array(imageSchema),
  lists: z.array(listSchema),
  headerFooter: headerFooterSchema,
  metadata: metadataSchema,
  entities: z.array(entitySchema),
  charts: z.array(chartSchema),
  footnotes: z.array(z.string()),
  codeBlocks: z.array(codeBlockSchema),
  references: z.array(z.string()),
});

export type PageContentZod = z.infer<typeof pageContentSchema>;
