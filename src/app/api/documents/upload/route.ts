import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/db";
import { getPageCount, getUploadPath } from "@/lib/pdf";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are accepted" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = path.extname(file.name) || ".pdf";
    const filename = `${uuidv4()}${ext}`;
    const uploadDir = path.join(process.cwd(), "uploads");

    await mkdir(uploadDir, { recursive: true });
    const filePath = getUploadPath(filename);
    await writeFile(filePath, buffer);

    // Get page count
    const totalPages = await getPageCount(filePath);

    const document = await prisma.document.create({
      data: {
        filename,
        originalName: file.name,
        fileSize: buffer.length,
        mimeType: file.type,
        totalPages,
        status: "UPLOADED",
      },
    });

    return NextResponse.json({
      data: {
        id: document.id,
        filename: document.filename,
        originalName: document.originalName,
        totalPages: document.totalPages,
      },
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
}
