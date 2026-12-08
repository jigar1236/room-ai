import type { RoomType, StyleType } from "@prisma/client";
import { logger } from "./logger";
import { decodeReviewableImage, RoomEditWarning, RoomReviewUnavailable, verifyRoomEditResult } from "./room-review";
import { generateWithAIGateway, isAIGatewayConfigured } from "./providers/ai-gateway";
import { generateWithGeminiImage } from "./providers/gemini-image";

export interface GenerationInput {
  originalImageUrl: string;
  sourceImage: { bytes: Buffer; mimeType: string };
  style: StyleType;
  roomType: RoomType;
  instructions?: string;
  numVariations?: number;
}

export interface GeneratedImageResult {
  url: string;
  metadata?: Record<string, any>;
}

export class ImageGenerationError extends Error {
  constructor() {
    super("Room redesign is temporarily unavailable. Please try again later.");
    this.name = "ImageGenerationError";
  }
}

export async function generateDesignImages(input: GenerationInput): Promise<GeneratedImageResult[]> {
  const numVariations = input.numVariations ?? 1;
  try {
    if (!input.sourceImage.bytes.length) throw new Error("Missing reference image");
    const results = isAIGatewayConfigured()
      ? await generateWithAIGateway(input, numVariations)
      : await generateWithGeminiImage(input, numVariations);
    const approved: GeneratedImageResult[] = [];
    for (const result of results) {
      const photo = decodeReviewableImage(result?.url);
      if (!photo || photo.bytes.equals(input.sourceImage.bytes)) continue;
      await verifyRoomEditResult(input, photo);
      approved.push(result);
    }
    if (!approved.length) throw new RoomEditWarning("UNVERIFIED_RESULT");
    return approved;
  } catch (error) {
    if (error instanceof RoomEditWarning || error instanceof RoomReviewUnavailable) throw error;
    logger.error("Room image generation failed", error);
    throw new ImageGenerationError();
  }
}

export function getConfiguredProviders(): string[] {
  if (isAIGatewayConfigured()) return ["ai-gateway"];
  if (process.env.GEMINI_API_KEY) return ["gemini-image"];
  return [];
}

export function isImageGenerationConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY) && getConfiguredProviders().length > 0;
}

export function getConfigStatus(): Record<string, boolean> {
  return {
    AI_GATEWAY_API_KEY: isAIGatewayConfigured(),
    GEMINI_API_KEY: Boolean(process.env.GEMINI_API_KEY),
  };
}
