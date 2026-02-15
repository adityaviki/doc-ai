import { readFile } from "fs/promises";
import path from "path";

export async function getPageCount(filePath: string): Promise<number> {
  const { pdf } = await import("pdf-to-img");
  const buffer = await readFile(filePath);
  const doc = await pdf(buffer, { scale: 1 });

  let count = 0;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  for await (const _page of doc) {
    count++;
  }
  return count;
}

export async function extractPageText(
  filePath: string,
  pageNumber: number
): Promise<string> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const buffer = await readFile(filePath);
  const data = new Uint8Array(buffer);
  const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
  const page = await doc.getPage(pageNumber);
  const textContent = await page.getTextContent();
  const text = textContent.items
    .map((item) => ("str" in item ? item.str : ""))
    .join(" ");
  await doc.destroy();
  return text;
}

export async function pageToBase64Image(
  filePath: string,
  pageNumber: number
): Promise<string> {
  const { pdf } = await import("pdf-to-img");
  const buffer = await readFile(filePath);
  const doc = await pdf(buffer, { scale: 1 });
  const image = await doc.getPage(pageNumber);
  return Buffer.from(image).toString("base64");
}

export function getUploadPath(filename: string): string {
  return path.join(process.cwd(), "uploads", filename);
}
