import type { RoomType, StyleType } from "@prisma/client";
import type { GenerationInput } from "./imagen";

const STYLE_PROMPTS: Record<StyleType, string> = {
  MODERN_MINIMALIST:
    "Apply modern minimalist interior design: clean lines, neutral palette, hidden storage, matte finishes, simple geometric furniture, minimal décor, focus on space and light.",
  SCANDINAVIAN:
    "Apply Scandinavian design: light oak wood furniture, white or light walls, pastel accents, soft textiles, cozy hygge feel, simple forms, plants, lots of natural light.",
  INDUSTRIAL:
    "Apply industrial design: exposed brick, metal fixtures, concrete textures, visible pipes, raw materials, leather seating, loft-style vibe, moody warm lighting.",
  BOHEMIAN:
    "Apply bohemian design: layered colorful textiles, patterns, many indoor plants, rattan and wood furniture, eclectic art, relaxed and artistic atmosphere.",
  TRADITIONAL:
    "Apply traditional design: classic furniture, rich woods, elegant moldings, neutral base with deep accent colors, symmetry, timeless and formal but comfortable.",
  COASTAL:
    "Apply coastal design: white and beige base, ocean blue accents, light woods, rattan and jute textures, airy curtains, relaxed beach house feeling.",
  MID_CENTURY_MODERN:
    "Apply mid-century modern design: low-profile wood furniture, tapered legs, simple organic shapes, warm woods, muted bold colors, minimal clutter.",
  JAPANESE_ZEN:
    "Apply Japanese zen design: low minimal furniture, natural woods, tatami-like textures, shoji-inspired surfaces, soft indirect lighting, calm and balanced space.",
  CONTEMPORARY:
    "Apply contemporary design: clean lines, mixed materials, neutral base with bold art accents, large statement pieces, refined and current design trends.",
  RUSTIC:
    "Apply rustic design: reclaimed wood, stone accents, cozy textiles, farmhouse elements, warm earthy colors, visible grain and natural textures.",
  ART_DECO:
    "Apply art deco design: bold geometric patterns, lacquered and glossy finishes, metallic accents (gold, brass), deep jewel tones, glamorous 1920s feel.",
  MEDITERRANEAN:
    "Apply Mediterranean design: warm earthy walls, terracotta or stone flooring, arches, wrought iron details, rustic wood, relaxed villa atmosphere.",
  LUXURY_MODERN:
    "Apply luxury modern design: premium finishes, marble or stone surfaces, designer furniture, statement lighting, minimal clutter, very high-end look.",
  CUSTOM:
    "Apply a beautiful, professional, photorealistic interior design style suitable for high-end clients, with cohesive materials, furniture and lighting.",
};

const ROOM_TYPE_NAMES: Record<RoomType, string> = {
  LIVING_ROOM: "living room",
  BEDROOM: "bedroom",
  KITCHEN: "kitchen",
  BATHROOM: "bathroom",
  DINING_ROOM: "dining room",
  OFFICE: "home office",
  BALCONY: "balcony",
  OTHER: "room",
};

/**
 * Build a strong interior-design prompt based on:
 * - room type
 * - style
 * - user custom instructions
 * - reference image usage
 */
export function buildInteriorPrompt(input: GenerationInput): string {
  const roomName = ROOM_TYPE_NAMES[input.roomType] || ROOM_TYPE_NAMES.OTHER;
  const styleDescription =
    STYLE_PROMPTS[input.style] || STYLE_PROMPTS.CUSTOM;

  const hasCustomInstructions =
    typeof input.instructions === "string" && input.instructions.trim().length > 0;

  const customInstructionBlock = hasCustomInstructions
    ? `\nCUSTOM REQUEST FROM CLIENT:\n${input.instructions?.trim()}\n`
    : "";

  // You can tweak wording over time to "train" behaviour further.
  return `
You are an interior renovation AI assistant for professional designers.

The client has uploaded a real photo of a ${roomName}.
Edit this photograph of the SAME room. Preserve the original framing, layout, and aspect ratio. The client request overrides style defaults for editable details; keep anything the client asks to preserve.

ROOM TYPE:
- ${roomName}

DESIGN STYLE:
- ${input.style}
- ${styleDescription}

STRUCTURAL CONSTRAINTS (DO NOT CHANGE):
- Keep the same wall positions, shape and proportions.
- Keep the same doors, windows and openings in the same place.
- Do NOT move or resize windows or doors.
- Keep the same ceiling height and room geometry.
- Keep the same camera angle, point of view and perspective.
- The redesigned image must clearly look like the same physical room.

STYLE DEFAULTS (use only for details not specified by the client):
- Replace furniture with pieces that match the selected style.
- Update wall finishes, paint and textures to fit the style.
- Update flooring material and pattern, keeping the same overall layout.
- Add or adjust décor items (artwork, rugs, plants, cushions, accessories).
- Improve lighting: ceiling lights, lamps and natural light atmosphere.
- Ensure realistic shadows, reflections and materials.
- Avoid clutter; make it look like a finished, styled project.

QUALITY REQUIREMENTS:
- Ultra photorealistic interior render.
- High resolution output suitable for client presentation.
- Clean edges, no distortions or surreal artifacts.
- Must look like a real photo of a professionally designed interior.

${customInstructionBlock}
IMPORTANT:
- Use the uploaded room image as the base structure and geometry.
- This is NOT a new imaginary space; it is a makeover of the SAME room.
- Do NOT generate cartoon or illustration styles; keep it realistic.
`.trim();
}
