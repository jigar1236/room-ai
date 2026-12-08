import type { GeneratedImageResult, GenerationInput } from "../imagen";
import { buildInteriorPrompt } from "../room-prompt";

type GeminiPart = { inlineData?: { mimeType?: string; data?: string } };
type GeminiResponse = { candidates?: { content?: { parts?: GeminiPart[] } }[] };

export async function generateWithGeminiImage(
  input: GenerationInput,
  numVariations: number,
): Promise<GeneratedImageResult[]> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("No image-editing provider configured");
  const model = process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image";
  const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent";
  const request = {
    contents: [{ role: "user", parts: [
      { text: buildInteriorPrompt(input) },
      { inlineData: { mimeType: input.sourceImage.mimeType, data: input.sourceImage.bytes.toString("base64") } },
    ] }],
    generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
  };
  const results: GeneratedImageResult[] = [];

  for (let i = 0; i < numVariations; i++) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      signal: AbortSignal.timeout(34_000),
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error("Gemini image request failed with status " + response.status);
    const result: GeminiResponse = await response.json();
    const image = result.candidates?.flatMap((candidate) => candidate.content?.parts ?? [])
      .map((part) => part.inlineData)
      .find((part) => part?.data && /^image\/(png|jpeg|webp)$/.test(part.mimeType ?? ""));
    if (!image?.data) throw new Error("Gemini did not return a redesign image");
    results.push({
      url: "data:" + image.mimeType + ";base64," + image.data,
      metadata: { provider: "gemini-image", model, variationIndex: i, style: input.style },
    });
  }
  return results;
}
