import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";

// Production uses Next.js to resolve extensionless TypeScript imports.
// This hook lets the Node 24 test runner load those same files without installing the app.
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
const input = {
  originalImageUrl: "https://storage.example/original.jpg",
  sourceImage: { bytes: Buffer.from("fixture-original"), mimeType: "image/jpeg" },
  style: "SCANDINAVIAN",
  roomType: "LIVING_ROOM",
  instructions: "Keep the blue sofa. Change only the wall color.",
};

function providerResponse(data) {
  return Response.json({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/webp", data } }] } }] });
}


test("room editing flow never silently falls back", async (t) => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.GEMINI_API_KEY;
  t.after(() => {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
  });

  delete process.env.GEMINI_API_KEY;
  assert.equal(isImageGenerationConfigured(), false);
  await assert.rejects(generateDesignImages(input), ImageGenerationError);

  process.env.GEMINI_API_KEY = "local-test-key";
  assert.equal(isImageGenerationConfigured(), true);
  const resultBytes = Buffer.from("fixture-redesign").toString("base64");
  let requestCount = 0;
  globalThis.fetch = async (url, options) => {
    requestCount++;
    assert.equal(new URL(url).hostname, "generativelanguage.googleapis.com");
    const payload = JSON.parse(options.body);
    const [textPart, imagePart] = payload.contents[0].parts;
    assert.ok(textPart.text.includes(input.instructions));
    assert.ok(textPart.text.includes("Follow it even if it conflicts with the selected style"));
    assert.deepEqual(imagePart.inlineData, {
      mimeType: input.sourceImage.mimeType,
      data: input.sourceImage.bytes.toString("base64"),
    });
    return providerResponse(resultBytes);
  };
  const [image] = await generateDesignImages(input);
  assert.equal(requestCount, 1);
  assert.equal(image.url, "data:image/webp;base64," + resultBytes);

  globalThis.fetch = async () => providerResponse(input.sourceImage.bytes.toString("base64"));
  await assert.rejects(generateDesignImages(input), ImageGenerationError);
  globalThis.fetch = async () => Response.json({ candidates: [{ content: { parts: [{ text: "No image" }] } }] });
  await assert.rejects(generateDesignImages(input), ImageGenerationError);
  globalThis.fetch = async () => new Response(null, { status: 503 });
  await assert.rejects(generateDesignImages(input), ImageGenerationError);
  await assert.rejects(generateDesignImages({ ...input, sourceImage: { ...input.sourceImage, bytes: Buffer.alloc(0) } }), ImageGenerationError);
});
