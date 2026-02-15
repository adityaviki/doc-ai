import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { scanDocument } from "@/lib/scan";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    if (document.status === "SCANNING") {
      return NextResponse.json(
        { error: "Document is already being scanned" },
        { status: 409 }
      );
    }

    // Fire-and-forget: start scanning in the background
    scanDocument(id).catch((err) => {
      console.error(`Background scan failed for ${id}:`, err);
    });

    return NextResponse.json(
      {
        data: {
          message: "Scanning started",
          documentId: id,
        },
      },
      { status: 202 }
    );
  } catch (error) {
    console.error("Scan trigger error:", error);
    return NextResponse.json(
      { error: "Failed to start scanning" },
      { status: 500 }
    );
  }
}
