import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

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

    const page = await prisma.page.findUnique({
      where: {
        documentId_pageNumber: {
          documentId: id,
          pageNumber,
        },
      },
    });

    if (!page) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    return NextResponse.json({
      data: {
        id: page.id,
        documentId: page.documentId,
        pageNumber: page.pageNumber,
        rawText: page.rawText,
        summary: page.summary,
        content: page.content,
        scannedAt: page.scannedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Get page error:", error);
    return NextResponse.json(
      { error: "Failed to get page" },
      { status: 500 }
    );
  }
}
