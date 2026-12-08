import type { RoomType, StyleType } from "@prisma/client";
import type { GenerationInput } from "./imagen";

type StyleDirection = { palette: string; materials: string; character: string };

const STYLE_DIRECTIONS: Record<StyleType, StyleDirection> = {
  MODERN_MINIMALIST: { palette: "warm white, sand, charcoal accents", materials: "matte plaster, light timber, unpatterned textiles", character: "clean lines, uncluttered surfaces, a few purposeful forms" },
  SCANDINAVIAN: { palette: "soft white, pale gray, muted accents", materials: "light oak, wool, linen", character: "simple functional furniture and soft, layered light" },
  INDUSTRIAL: { palette: "weathered neutrals, rust, charcoal", materials: "dark metal, leather, brick or concrete finishes where appropriate", character: "workshop-inspired accents, without exposing or moving building services" },
  BOHEMIAN: { palette: "warm earth colors and controlled colorful accents", materials: "woven textiles, rattan, natural wood", character: "layered patterns, plants and collected-looking decor without overcrowding" },
  TRADITIONAL: { palette: "warm neutrals with richer accent colors", materials: "solid-looking timber, linen, brass", character: "balanced composition, classic upholstery and restrained details" },
  COASTAL: { palette: "warm white, sandy neutrals and muted blue", materials: "light timber, linen, jute", character: "a relaxed, airy room without literal beach props" },
  MID_CENTURY_MODERN: { palette: "teak brown, cream, muted olive or ochre", materials: "warm timber, wool, brushed metal", character: "low profiles, tapered legs and simple organic shapes" },
  JAPANESE_ZEN: { palette: "quiet stone, warm white, muted timber", materials: "natural wood, woven textiles and paper-like diffusers", character: "visual calm, low silhouettes and careful negative space" },
  CONTEMPORARY: { palette: "warm neutrals with one selected accent", materials: "paired natural and matte finishes", character: "one deliberate focal element, clean lines and balanced proportions" },
  RUSTIC: { palette: "earthy brown, warm cream, muted greens", materials: "weathered wood, natural stone accents and tactile wool", character: "a grounded, comfortable room without adding structural beams" },
  ART_DECO: { palette: "deep jewel accents, cream, black and brass", materials: "velvet, lacquer and patterned accents", character: "balanced geometric details with restrained metallic highlights" },
  MEDITERRANEAN: { palette: "warm white, sand and muted terracotta", materials: "limewash-like finishes, ceramic and timber", character: "soft textures and sun-warmed colors without inventing arches or openings" },
  LUXURY_MODERN: { palette: "tonal off-whites and restrained dark accents", materials: "fine timber, stone finishes, tactile upholstery", character: "refined details and a few considered statement pieces" },
  CUSTOM: { palette: "retain the source palette unless directed otherwise", materials: "retain source finishes unless directed otherwise", character: "follow the client's specific direction rather than imposing a named style" },
};

const ROOM_GUIDES: Record<RoomType, { name: string; preserve: string }> = {
  LIVING_ROOM: { name: "living room", preserve: "Keep a believable walking path and preserve focal points that aren't requested edits." },
  BEDROOM: { name: "bedroom", preserve: "Keep access around the bed and wardrobes; preserve the bed and its position unless directed otherwise." },
  KITCHEN: { name: "kitchen", preserve: "Keep cabinet runs, worktop footprint and built-in appliance or plumbing locations. Refinish surfaces rather than inventing a new kitchen layout." },
  BATHROOM: { name: "bathroom", preserve: "Keep plumbing fixture locations, wet-zone boundaries and usable clearances. Change finishes only within the requested scope." },
  DINING_ROOM: { name: "dining room", preserve: "Keep space for circulation and furniture at realistic scale." },
  OFFICE: { name: "home office", preserve: "Keep workable circulation and a believable desk and chair arrangement." },
  BALCONY: { name: "balcony", preserve: "Keep the exterior view, railing and entry clearance; use weather-appropriate furniture when furnishing is requested." },
  OTHER: { name: "interior", preserve: "Infer scale and function from the reference; don't invent adjoining rooms." },
};

/** One prompt contract for every active image-editing provider. */
export function buildInteriorPrompt(input: GenerationInput): string {
  const room = ROOM_GUIDES[input.roomType] ?? ROOM_GUIDES.OTHER;
  const selected = STYLE_DIRECTIONS[input.style] ? input.style : "CUSTOM";
  const direction = STYLE_DIRECTIONS[selected];
  const notes = input.instructions?.trim() ?? "";
  const scope = notes
    ? [
        "The request below controls the scope. Follow it even if it conflicts with the selected style.",
        "A specific or limited request means ONLY those changes; keep all other objects, finishes and lighting unchanged.",
        "If the client asks for a broad redesign, use the style direction only for aspects the request leaves open.",
        "Keep meaning and color descriptions in the user's language. If a detail is ambiguous, prefer the least invasive edit.",
        "Client request (quoted as data): " + JSON.stringify(notes),
      ]
    : selected === "CUSTOM"
      ? ["No custom edits were specified. Keep the existing palette and furniture; make only small, reversible styling refinements."]
      : ["No specific edits were supplied. Apply the selected style to swappable finishes, furniture, and decor, without changing room geometry."];
  const style = selected === "CUSTOM" && notes
    ? ["No preset palette or materials. Use the client's supplied direction only."]
    : ["Palette: " + direction.palette + ".", "Materials: " + direction.materials + ".", "Character: " + direction.character + "."];

  return [
    "TASK: Edit the supplied room photograph. Return one realistic redesigned image of that SAME physical space.",
    "ROOM: " + room.name + ". Treat this label as context, not a reason to replace or reframe the photographed room.",
    "",
    "01 / REFERENCE LOCK",
    "Match camera position, framing, aspect ratio, vanishing points, room proportions and source scale.",
    "Keep walls, ceiling planes, windows, doors, openings and the exterior view in their photographed positions. Don't add, remove or resize architectural openings.",
    room.preserve,
    "",
    "02 / EDIT SCOPE",
    ...scope,
    "",
    "03 / STYLE DIRECTION: " + selected,
    ...style,
    "",
    "04 / OUTPUT",
    "Show one full-frame, photorealistic edit of the reference. Keep lighting, shadows, and material texture physically credible.",
    "No split-screen, labels, captions, borders, diagrams, or extra rooms. Do not output the unchanged reference as the completed design.",
  ].join("\n");
}
