import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildInteriorPrompt } from "../lib/room-prompt.ts";

const input={roomType:"LIVING_ROOM",style:"SCANDINAVIAN"};
const schema=readFileSync(new URL("../prisma/schema.prisma",import.meta.url),"utf8");
function values(name) {
  return schema.split("enum "+name+" {")[1].split("}")[0].trim().split(/\s+/);
}

test("every configured style and room gets the same reference and output contract",()=>{
  for(const style of values("StyleType")) {
    const prompt=buildInteriorPrompt({...input,style});
    assert.match(prompt,/REFERENCE LOCK/);
    assert.ok(prompt.includes("STYLE DIRECTION: "+style));
    assert.match(prompt,/aspect ratio/);
    assert.match(prompt,/one full-frame/);
  }
  for(const roomType of values("RoomType")) {
    const prompt=buildInteriorPrompt({...input,roomType});
    assert.doesNotMatch(prompt,/undefined/);
    assert.match(prompt,/Keep|Infer/);
  }
});

test("narrow edits preserve everything else and localized notes survive intact",()=>{
  const notes="સોફા જેવો છે એવો રાખો. ફક્ત દીવાલનો રંગ ઓલિવ ગ્રીન કરો.";
  const prompt=buildInteriorPrompt({...input,instructions:" "+notes+" "});
  assert.ok(prompt.includes(JSON.stringify(notes)));
  assert.match(prompt,/ONLY those changes/);
  assert.match(prompt,/all other objects, finishes and lighting unchanged/);
  assert.match(prompt,/Follow it even if it conflicts with the selected style/);
  assert.ok(prompt.indexOf(notes)<prompt.indexOf("STYLE DIRECTION"));
});

test("custom scope never imports a default preset and room-specific anchors persist",()=>{
  const custom=buildInteriorPrompt({...input,style:"CUSTOM",roomType:"KITCHEN",instructions:'Keep the "oak" doors.\nUpdate the counter.'});
  assert.match(custom,/cabinet runs, worktop footprint/);
  assert.match(custom,/No preset palette or materials/);
  assert.ok(custom.includes("Client request (quoted as data):"));
  assert.doesNotMatch(custom,/light oak, wool, linen/);
  const noNotes=buildInteriorPrompt({...input,style:"CUSTOM",instructions:"   "});
  assert.match(noNotes,/No custom edits were specified/);
  assert.doesNotMatch(noNotes,/Client request/);
});
