/**
 * AI Gateway Image Generation Provider
 * Uses AI Gateway API for image generation
 *
 * This version is optimized for interior design:
 * - Uses user-uploaded room photo as base
 * - Preserves architecture & perspective
 * - Applies chosen style + custom instructions
 */

import type { GeneratedImageResult, GenerationInput } from "../imagen";
import { buildInteriorPrompt } from "../room-prompt";
import { logger } from "../logger";

const AI_GATEWAY_API_KEY = process.env.AI_GATEWAY_API_KEY;
const AI_GATEWAY_ENDPOINT = process.env.AI_GATEWAY_ENDPOINT;
const AI_GATEWAY_MODEL = process.env.AI_GATEWAY_MODEL;

// --- STYLE PROMPTS (INTERIOR DESIGN FOCUSED) ---
/**
 * Check if AI Gateway API is configured
 */
export function isAIGatewayConfigured(): boolean {
  return Boolean(AI_GATEWAY_API_KEY && AI_GATEWAY_ENDPOINT && AI_GATEWAY_MODEL);
}

/**
 * Generate images using AI Gateway API
 * Supports reference images via base64 for img2img style generation
 */
export async function generateWithAIGateway(
  input: GenerationInput,
  numVariations: number
): Promise<GeneratedImageResult[]> {
  if (!AI_GATEWAY_API_KEY || !AI_GATEWAY_ENDPOINT || !AI_GATEWAY_MODEL) {
    throw new Error("AI_GATEWAY_API_KEY is not configured");
  }

  const prompt = buildInteriorPrompt(input);
  const results: GeneratedImageResult[] = [];

  const referenceImageBase64 = input.sourceImage.bytes.toString("base64");

  for (let i = 0; i < numVariations; i++) {
    try {
      console.log(
        `🖼️ Generating AI Gateway image ${i + 1}/${numVariations}...`
      );
      console.log(`📍 Using endpoint: ${AI_GATEWAY_ENDPOINT}`);
      console.log(`🤖 Using model: ${AI_GATEWAY_MODEL}`);

      // Build request body - flexible to work with different API structures
      const requestBody: any = {
        model: AI_GATEWAY_MODEL,
        prompt,
        n: 1, // Generate one image per request
        image: referenceImageBase64,
        mode: "img2img",
      };

      const response = await fetch(AI_GATEWAY_ENDPOINT, {
        method: "POST",
        signal: AbortSignal.timeout(45_000),
        headers: {
          "Authorization": `Bearer ${AI_GATEWAY_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error("AI Gateway image request failed with status " + response.status);
      }

      const data = await response.json();

      // Handle different response formats
      let imageUrl: string | null = null;
      let imageBase64: string | null = null;

      // Try common response formats
      if (data.image) {
        imageUrl = data.image;
      } else if (data.data?.[0]?.url) {
        imageUrl = data.data[0].url;
      } else if (data.data?.[0]?.b64_json) {
        imageBase64 = data.data[0].b64_json;
      } else if (data.url) {
        imageUrl = data.url;
      } else if (data.images?.[0]) {
        imageUrl = data.images[0];
      } else if (typeof data === "string") {
        // Some APIs return base64 directly as string
        imageBase64 = data;
      }

      if (!imageUrl && !imageBase64) {
        throw new Error("Failed to parse image from AI Gateway response");
      }

      const finalUrl = imageBase64
        ? `data:image/png;base64,${imageBase64}`
        : imageUrl!;

      results.push({
        url: finalUrl,
        metadata: {
          provider: "ai-gateway",
          model: AI_GATEWAY_MODEL,
          variationIndex: i,
          style: input.style,
        },
      });

      console.log(`✓ Image ${i + 1} generated successfully`);
    } catch (error: any) {
      const errorMessage =
        error?.message || JSON.stringify(error?.error || error);
      console.error(`❌ Failed to generate AI Gateway image ${i + 1}:`, errorMessage);
      logger.error(`Failed to generate AI Gateway variation ${i}`, error);

      // If it's the first image and it fails, throw the error
      if (i === 0) {
        throw error;
      }
      // Otherwise, continue with remaining variations
    }
  }

  if (results.length === 0) {
    const errorMsg =
      `No images generated from AI Gateway. ` +
      `Check your AI_GATEWAY_API_KEY, AI_GATEWAY_ENDPOINT, and AI_GATEWAY_MODEL environment variables.`;
    console.error(`❌ ${errorMsg}`);
    throw new Error(errorMsg);
  }

  logger.info("AI Gateway generation completed", { count: results.length });
  return results;
}
