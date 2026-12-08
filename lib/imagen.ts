import type { RoomType, StyleType } from "@prisma/client";
import { logger } from "./logger";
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
    const sourceBase64 = input.sourceImage.bytes.toString("base64");
    const usable = results.filter(({ url }) =>
      typeof url === "string" && url !== input.originalImageUrl &&
      (url.startsWith("https://") ||
        (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(url) &&
          url.slice(url.indexOf(",") + 1) !== sourceBase64))
    );
    if (!usable.length) throw new Error("Image provider returned no usable redesign");
    return usable;
  } catch (error) {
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
  return getConfiguredProviders().length > 0;
}

export function getConfigStatus(): Record<string, boolean> {
  return {
    AI_GATEWAY_API_KEY: isAIGatewayConfigured(),
    GEMINI_API_KEY: Boolean(process.env.GEMINI_API_KEY),
  };
}
