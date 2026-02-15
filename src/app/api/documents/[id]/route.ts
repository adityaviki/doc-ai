import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        pages: {
          select: {
            id: true,
            pageNumber: true,
            summary: true,
            scannedAt: true,
          },
          orderBy: { pageNumber: "asc" },
        },
      },
    });

    if (!document) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: {
        id: document.id,
        filename: document.filename,
        originalName: document.originalName,
        fileSize: document.fileSize,
        mimeType: document.mimeType,
        totalPages: document.totalPages,
        status: document.status,
        errorMessage: document.errorMessage,
        uploadedAt: document.uploadedAt.toISOString(),
        scannedAt: document.scannedAt?.toISOString() ?? null,
        pages: document.pages.map((p) => ({
          id: p.id,
          pageNumber: p.pageNumber,
          summary: p.summary,
          scannedAt: p.scannedAt.toISOString(),
        })),
      },
    });
  } catch (error) {
    console.error("Get document error:", error);
    return NextResponse.json(
      { error: "Failed to get document" },
      { status: 500 }
    );
  }
}
