import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUploadPath } from "@/lib/pdf";
import { readFile } from "fs/promises";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; pageNum: string }> }
) {
  try {
    const { id, pageNum } = await params;
    const pageNumber = parseInt(pageNum, 10);

    if (isNaN(pageNumber) || pageNumber < 1) {
      return NextResponse.json(
        { error: "Invalid page number" },
        { status: 400 }
      );
    }

    const document = await prisma.document.findUnique({
      where: { id },
      select: { filename: true },
    });

    if (!document) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    const filePath = getUploadPath(document.filename);
    const { pdf } = await import("pdf-to-img");
    const buffer = await readFile(filePath);
    const doc = await pdf(buffer, { scale: 2 });
    const image = await doc.getPage(pageNumber);

    return new NextResponse(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Page image error:", error);
    return NextResponse.json(
      { error: "Failed to render page image" },
      { status: 500 }
    );
  }
}
