import { prisma } from "./db";
import { anthropic, AI_MODEL } from "./ai";
import { extractPageText, pageToBase64Image, getUploadPath } from "./pdf";
import { buildPageAnalysisPrompt, buildSummaryPrompt } from "./prompts";
import { pageContentSchema } from "./schemas";
import type { PageContent } from "@/types/document";

function emptyPageContent(pageNumber: number): PageContent {
  return {
    sections: [],
    tables: [],
    images: [],
    lists: [],
    headerFooter: { header: "", footer: "" },
    metadata: {
      pageNumber,
      hasImages: false,
      hasTables: false,
      hasCode: false,
      dominantContentType: "text",
    },
    entities: [],
    charts: [],
    footnotes: [],
    codeBlocks: [],
    references: [],
  };
}

async function analyzeWithImage(
  imageBase64: string,
  prompt: string
): Promise<string> {
  const response = await anthropic.messages.create({
    model: AI_MODEL,
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: "image/png",
              data: imageBase64,
            },
          },
          { type: "text", text: prompt },
        ],
      },
    ],
  });
  const block = response.content[0];
  return block.type === "text" ? block.text : "{}";
}

async function analyzeTextOnly(prompt: string): Promise<string> {
  const response = await anthropic.messages.create({
    model: AI_MODEL,
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });
  const block = response.content[0];
  return block.type === "text" ? block.text : "{}";
}

async function scanPage(
  filePath: string,
  pageNumber: number
): Promise<{ summary: string; rawText: string; content: PageContent }> {
  // Extract text first (fast, always works)
  const rawText = await extractPageText(filePath, pageNumber);
  const analysisPrompt = buildPageAnalysisPrompt(pageNumber, rawText);

  // Try with image first, fall back to text-only
  let analysisText: string;
  try {
    const imageBase64 = await pageToBase64Image(filePath, pageNumber);
    const imageSizeKB = Math.round((imageBase64.length * 3) / 4 / 1024);
    console.log(`  Page ${pageNumber} image: ${imageSizeKB} KB`);

    // If image is over 4MB base64, skip it to avoid timeout
    if (imageBase64.length > 5_500_000) {
      console.log(`  Image too large (${imageSizeKB} KB), using text-only`);
      analysisText = await analyzeTextOnly(analysisPrompt);
    } else {
      analysisText = await analyzeWithImage(imageBase64, analysisPrompt);
    }
  } catch (err) {
    console.warn(`  Image analysis failed for page ${pageNumber}, falling back to text-only:`, err instanceof Error ? err.message : err);
    analysisText = await analyzeTextOnly(analysisPrompt);
  }

  // Parse and validate the JSON response
  let content: PageContent;
  try {
    let jsonStr = analysisText;
    const jsonMatch = analysisText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }
    const parsed = JSON.parse(jsonStr);
    content = pageContentSchema.parse(parsed) as unknown as PageContent;
  } catch {
    console.error(`  Failed to parse AI response for page ${pageNumber}, using empty content`);
    content = emptyPageContent(pageNumber);
  }

  // Get summary
  const summaryResponse = await anthropic.messages.create({
    model: AI_MODEL,
    max_tokens: 300,
    messages: [{ role: "user", content: buildSummaryPrompt(rawText) }],
  });
  const summaryBlock = summaryResponse.content[0];
  const summary = summaryBlock.type === "text" ? summaryBlock.text.trim() : "";

  return { summary, rawText, content };
}

export async function scanDocument(documentId: string): Promise<void> {
  const document = await prisma.document.findUnique({
    where: { id: documentId },
  });

  if (!document) {
    throw new Error(`Document ${documentId} not found`);
  }

  const filePath = getUploadPath(document.filename);

  // Mark as scanning
  await prisma.document.update({
    where: { id: documentId },
    data: { status: "SCANNING" },
  });

  try {
    // Find pages already scanned so we can skip them
    const existingPages = await prisma.page.findMany({
      where: { documentId },
      select: { pageNumber: true },
    });
    const donePages = new Set(existingPages.map((p) => p.pageNumber));

    for (let page = 1; page <= document.totalPages; page++) {
      if (donePages.has(page)) {
        console.log(`Skipping page ${page}/${document.totalPages} (already scanned)`);
        continue;
      }

      console.log(`Scanning page ${page}/${document.totalPages}...`);
      const result = await scanPage(filePath, page);

      await prisma.page.create({
        data: {
          documentId,
          pageNumber: page,
          rawText: result.rawText,
          summary: result.summary,
          content: JSON.parse(JSON.stringify(result.content)),
          scannedAt: new Date(),
        },
      });
      console.log(`Page ${page}/${document.totalPages} done`);
    }

    await prisma.document.update({
      where: { id: documentId },
      data: { status: "SCANNED", scannedAt: new Date() },
    });
  } catch (error) {
    console.error(`Scan failed for document ${documentId}:`, error);
    await prisma.document.update({
      where: { id: documentId },
      data: {
        status: "FAILED",
        errorMessage:
          error instanceof Error ? error.message : "Unknown error during scanning",
      },
    });
  }
}
