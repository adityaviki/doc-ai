import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const documents = await prisma.document.findMany({
      orderBy: { uploadedAt: "desc" },
      include: {
        _count: { select: { pages: true } },
      },
    });

    return NextResponse.json({
      data: documents.map((doc) => ({
        id: doc.id,
        filename: doc.filename,
        originalName: doc.originalName,
        fileSize: doc.fileSize,
        mimeType: doc.mimeType,
        totalPages: doc.totalPages,
        status: doc.status,
        errorMessage: doc.errorMessage,
        uploadedAt: doc.uploadedAt.toISOString(),
        scannedAt: doc.scannedAt?.toISOString() ?? null,
        scannedPages: doc._count.pages,
      })),
    });
  } catch (error) {
    console.error("List documents error:", error);
    return NextResponse.json(
      { error: "Failed to list documents" },
      { status: 500 }
    );
  }
}
