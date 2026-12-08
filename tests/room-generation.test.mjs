import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith(".") && context.parentURL?.endsWith(".ts")) {
      const tsUrl = new URL(specifier + ".ts", context.parentURL);
      if (existsSync(tsUrl)) return next(tsUrl.href, context);
    }
    return next(specifier, context);
  },
});

delete process.env.AI_GATEWAY_API_KEY;
delete process.env.AI_GATEWAY_ENDPOINT;
delete process.env.AI_GATEWAY_MODEL;
const { generateDesignImages, ImageGenerationError, isImageGenerationConfigured } = await import("../lib/imagen.ts");
const { screenRoomEditRequest, RoomEditWarning, RoomReviewUnavailable } = await import("../lib/room-review.ts");
const sourceBytes = readFileSync(new URL("../public/empty-living-room-before-renovation.jpg", import.meta.url));
const resultBytes = readFileSync(new URL("../public/modern-minimalist-living-room.jpg", import.meta.url));
const input = {
  originalImageUrl: "",
  sourceImage: { bytes: sourceBytes, mimeType: "image/jpeg" },
  style: "SCANDINAVIAN",
  roomType: "LIVING_ROOM",
  instructions: "Keep the blue sofa. Change only the wall color.",
};

const verdict = (decision, extra = {}, finishReason = "STOP") => Response.json({
  candidates: [{ finishReason, content: { parts: [{ text: JSON.stringify({ decision, ...extra }) }] } }],
});

const imageReply = (bytes, mimeType = "image/jpeg") => Response.json({
  candidates: [{ content: { parts: [{ inlineData: { mimeType, data: bytes.toString("base64") } }] } }],
});

test("intake, image generation and independent output review enforce pass-or-warning", async (t) => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.GEMINI_API_KEY;
  t.after(() => {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
  });

  delete process.env.GEMINI_API_KEY;
  assert.equal(isImageGenerationConfigured(), false);
  await assert.rejects(screenRoomEditRequest(input), RoomReviewUnavailable);
  assert.equal(process.env.GEMINI_API_KEY, undefined);

  process.env.GEMINI_API_KEY = "local-test-key";
  assert.equal(isImageGenerationConfigured(), true);
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return verdict("CLARIFY");
  };
  await assert.rejects(screenRoomEditRequest(input), { name:"RoomEditWarning", code:"CLARIFY" });
  await assert.rejects(screenRoomEditRequest({ ...input, sourceImage: { ...input.sourceImage, bytes:Buffer.from("bad upload") } }), { name:"RoomEditWarning", code:"INVALID_PHOTO" });
  assert.equal(calls, 1);

  const requests = [];
  globalThis.fetch = async (url, options) => {
    assert.equal(new URL(url).hostname, "generativelanguage.googleapis.com");
    const payload = JSON.parse(options.body);
    requests.push(payload);
    const parts = payload.contents[0].parts;
    assert.ok(parts[0].text.includes(input.instructions));
    assert.equal(parts[1].inlineData.data, sourceBytes.toString("base64"));
    if (!payload.systemInstruction) return imageReply(resultBytes);
    if (parts.length === 2) return verdict("ALLOW");
    assert.equal(parts[2].inlineData.data, resultBytes.toString("base64"));
    return verdict("PASS");
  };
  await screenRoomEditRequest(input);
  const [image] = await generateDesignImages(input);
  assert.equal(requests.length, 3);
  assert.equal(image.url, "data:image/jpeg;base64," + resultBytes.toString("base64"));

  globalThis.fetch = async (url, options) => JSON.parse(options.body).systemInstruction
    ? verdict("OUT_OF_SCOPE") : assert.fail("Invalid prompts must not reach generation");
  await assert.rejects(screenRoomEditRequest({ ...input, instructions:"What is the weather?" }), { code:"OUT_OF_SCOPE" });

  globalThis.fetch = async (url, options) => JSON.parse(options.body).systemInstruction ? verdict("MISMATCH") : imageReply(resultBytes);
  await assert.rejects(generateDesignImages(input), { code:"UNVERIFIED_RESULT" });
  globalThis.fetch = async (url, options) => JSON.parse(options.body).systemInstruction ? verdict("PASS", { prose:"Should never be displayed" }) : imageReply(resultBytes);
  await assert.rejects(generateDesignImages(input), RoomReviewUnavailable);
  globalThis.fetch = async (url, options) => JSON.parse(options.body).systemInstruction ? verdict("PASS", {}, "MAX_TOKENS") : imageReply(resultBytes);
  await assert.rejects(generateDesignImages(input), RoomReviewUnavailable);
  globalThis.fetch = async () => imageReply(sourceBytes);
  await assert.rejects(generateDesignImages(input), RoomEditWarning);
  globalThis.fetch = async () => imageReply(Buffer.from("not an image"));
  await assert.rejects(generateDesignImages(input), RoomEditWarning);
  globalThis.fetch = async () => Response.json({ candidates: [{ content: { parts: [{ text: "No image" }] } }] });
  await assert.rejects(generateDesignImages(input), ImageGenerationError);
  globalThis.fetch = async () => new Response(null, { status: 503 });
  await assert.rejects(screenRoomEditRequest(input), RoomReviewUnavailable);
});
