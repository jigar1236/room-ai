import { NextRequest, NextResponse } from "next/server";
import { createDesign } from "@/actions/generation";
import { StyleType, RoomType } from "@prisma/client";
import { logger } from "@/lib/logger";
import { auth } from "@/lib/auth-config";
import { ImageGenerationError, isImageGenerationConfigured } from "@/lib/imagen";
import { RoomEditWarning, RoomReviewUnavailable } from "@/lib/room-review";

export const runtime = "nodejs";
export const maxDuration = 60; // Allow up to 60 seconds for generation

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const image = formData.get("image");
    const style = formData.get("style");
    const roomType = formData.get("roomType");
    const instructions = formData.get("instructions");

    if (!(image instanceof File) || image.size === 0) {
      return NextResponse.json(
        { error: "Image is required" },
        { status: 400 }
      );
    }

    if (typeof style !== "string" || !Object.values(StyleType).includes(style as StyleType)) {
      return NextResponse.json(
        { error: "Choose a valid design style." },
        { status: 400 }
      );
    }

    // Validate file type
    if (!["image/jpeg", "image/png", "image/webp"].includes(image.type)) {
      return NextResponse.json(
        { error: "Upload a JPEG, PNG, or WebP room photo." },
        { status: 400 }
      );
    }

    // Validate file size (4 MB max)
    if (image.size > 4 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image too large. Maximum size is 4 MB." },
        { status: 400 }
      );
    }

    if (roomType !== null && (typeof roomType !== "string" || !Object.values(RoomType).includes(roomType as RoomType))) {
      return NextResponse.json({ error: "Choose a valid room type." }, { status: 400 });
    }
    if (instructions !== null && (typeof instructions !== "string" || instructions.length > 2000)) {
      return NextResponse.json({ error: "Keep your design instructions under 2,000 characters." }, { status: 400 });
    }

    if (!isImageGenerationConfigured()) {
      return NextResponse.json({ error: new ImageGenerationError().message }, { status: 503 });
    }

    // Convert file to buffer
    const arrayBuffer = await image.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await createDesign({
      imageBuffer: buffer,
      imageName: image.name,
      imageMimeType: image.type,
      style: style as StyleType,
      roomType: (roomType as RoomType | null) ?? RoomType.LIVING_ROOM,
      instructions: typeof instructions === "string" ? instructions.trim() || undefined : undefined,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof RoomEditWarning) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 422 });
    }
    if (error instanceof ImageGenerationError || error instanceof RoomReviewUnavailable) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    logger.error("Generation API error", error);
    
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : "Failed to generate design",
      },
      { status: 500 }
    );
  }
}
