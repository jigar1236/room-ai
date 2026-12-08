"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSession } from "next-auth/react";
import type { RoomType, StyleType } from "@prisma/client";
import { ArrowUpRight, CircleAlert, Coins, ImageIcon, Loader2, WandSparkles } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/dashboard-layout";
import { UploadHero } from "@/components/upload-hero";
import { DESIGN_STYLES, StyleGrid } from "@/components/style-grid";
import { GenerationCard } from "@/components/generation-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const ROOM_TYPES: { value: RoomType; label: string }[] = [
  { value: "LIVING_ROOM", label: "Living room" },
  { value: "BEDROOM", label: "Bedroom" },
  { value: "KITCHEN", label: "Kitchen" },
  { value: "BATHROOM", label: "Bathroom" },
  { value: "DINING_ROOM", label: "Dining room" },
  { value: "OFFICE", label: "Home office" },
  { value: "BALCONY", label: "Balcony" },
  { value: "OTHER", label: "Other" },
];
const DESIGN_COST = 1;

interface GeneratedImage { id: string; imageUrl: string; isFavorite?: boolean }
interface RecentDesign { id: string; generations: GeneratedImage[] }
interface Result { original: string; images: GeneratedImage[]; style: string }

export default function DashboardPage() {
  const { status } = useSession();
  const [selectedImage, setImage] = useState<{ file: File; preview: string } | null>(null);
  const [selectedStyle, setStyle] = useState<StyleType | null>(null);
  const [roomType, setRoomType] = useState<RoomType>("LIVING_ROOM");
  const [instructions, setInstructions] = useState("");
  const [generating, setGenerating] = useState(false);
  const busy = useRef(false);
  const [result, setResult] = useState<Result | null>(null);
  const [selectedOutput, setOutput] = useState(0);
  const [view, setView] = useState<"original" | "redesign">("redesign");
  const [error, setError] = useState("");
  const [recent, setRecent] = useState<RecentDesign[]>([]);
  const [credits, setCredits] = useState<number | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const settingsHeading = useRef<HTMLHeadingElement>(null);

  async function refreshStudio() {
    const [creditsResponse, designsResponse] = await Promise.allSettled([
      fetch("/api/user/credits"),
      fetch("/api/designs/recent"),
    ]);
    if (creditsResponse.status === "fulfilled" && creditsResponse.value.ok) {
      const data = await creditsResponse.value.json().catch(() => null);
      if (typeof data?.credits === "number") setCredits(data.credits);
    }
    if (designsResponse.status === "fulfilled" && designsResponse.value.ok) {
      const data = await designsResponse.value.json().catch(() => null);
      if (Array.isArray(data?.designs)) setRecent(data.designs);
    }
  }

  useEffect(() => {
    if (status === "authenticated") void refreshStudio();
  }, [status]);

  useEffect(() => {
    if (result) resultHeading.current?.focus();
  }, [result]);

  function changeImage(file?: File, preview?: string) {
    setImage(file && preview ? { file, preview } : null);
    setResult(null);
    setError("");
  }

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedImage || !selectedStyle || busy.current) return;
    if (credits !== null && credits < DESIGN_COST) {
      setError("You need one credit to create a redesign.");
      return;
    }
    busy.current = true;
    setGenerating(true);
    setError("");

    try {
      const payload = new FormData();
      payload.set("image", selectedImage.file);
      payload.set("style", selectedStyle);
      payload.set("roomType", roomType);
      if (instructions.trim()) payload.set("instructions", instructions.trim());
      const response = await fetch("/api/generate", { method: "POST", body: payload });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const message = data?.error ?? data?.message;
        throw new Error(typeof message === "string" && response.status < 500
          ? message
          : response.status === 503
            ? "Redesigns are temporarily unavailable. Your photo and choices are still here."
            : "We couldn’t create a redesign. Your photo and choices are still here.");
      }
      const images: GeneratedImage[] = Array.isArray(data?.generations)
        ? data.generations.filter((image: GeneratedImage) => typeof image?.id === "string" && typeof image?.imageUrl === "string" && image.imageUrl.length > 0)
        : [];
      if (!images.length) throw new Error("No redesign was returned. Please try again.");
      setOutput(0);
      setView("redesign");
      setResult({ original: selectedImage.preview, images, style: DESIGN_STYLES.find((style) => style.id === selectedStyle)?.name ?? selectedStyle });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Something went wrong. Please try again.");
    } finally {
      busy.current = false;
      setGenerating(false);
      void refreshStudio();
    }
  }

  async function toggleFavorite(id: string) {
    try {
      const response = await fetch("/api/designs/favorite", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ imageId: id }) });
      if (!response.ok) throw new Error("Could not update saved designs.");
      const data = await response.json().catch(() => null);
      const toggle = (image: GeneratedImage) => image.id === id ? { ...image, isFavorite: typeof data?.isFavorite === "boolean" ? data.isFavorite : !image.isFavorite } : image;
      setResult((previous) => previous && ({ ...previous, images: previous.images.map(toggle) }));
      setRecent((previous) => previous.map((design) => ({ ...design, generations: design.generations.map(toggle) })));
    } catch {
      toast.error("Could not update saved designs.");
    }
  }

  const output = result?.images[selectedOutput];
  const hasCredit = credits === null || credits >= DESIGN_COST;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8 pb-8 sm:space-y-10">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Your workspace</p>
            <h1 className="mt-2 font-display text-4xl font-normal tracking-tight sm:text-5xl">Design studio</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">Start with a photo of your room. Try a new look without moving a thing.</p>
          </div>
          {credits !== null && <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-medium"><Coins aria-hidden="true" className="size-4 text-primary" />{credits} {credits === 1 ? "credit" : "credits"}</span>}
        </header>

        <form onSubmit={generate} className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <section aria-labelledby="photo-heading" className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Step 01</p>
              <h2 id="photo-heading" className="mt-1 font-display text-2xl sm:text-3xl">Your room photo</h2>
            </div>
            <UploadHero onImageSelect={changeImage} onImageRemove={changeImage} isUploading={generating} />
          </section>

          <section aria-labelledby="settings-heading" className="min-w-0 space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Step 02</p>
              <h2 id="settings-heading" tabIndex={-1} ref={settingsHeading} className="mt-1 font-display text-2xl sm:text-3xl">Make it yours</h2>
              <p className="mt-1 text-sm text-muted-foreground">Pick a style, then tell RoomAI what to keep or change.</p>
            </div>
            <StyleGrid selectedStyle={selectedStyle} onSelect={setStyle} disabled={generating} />
            <div className="space-y-2">
              <Label htmlFor="studio-room-type">Room type</Label>
              <select id="studio-room-type" value={roomType} onChange={(event) => setRoomType(event.target.value as RoomType)} disabled={generating} className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring">
                {ROOM_TYPES.map((room) => <option key={room.value} value={room.value}>{room.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="studio-instructions">Design notes <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Textarea id="studio-instructions" maxLength={2000} disabled={generating} rows={3} placeholder="Keep the sofa. Paint the walls olive green." value={instructions} onChange={(event) => setInstructions(event.target.value)} className="min-h-24 bg-background" />
            </div>
            {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"><CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{error}</div>}
            <div className="space-y-2 border-t border-border pt-4">
              <Button type="submit" size="lg" disabled={!selectedImage || !selectedStyle || generating || !hasCredit} className="min-h-12 w-full rounded-xl">
                {generating ? <Loader2 aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <WandSparkles aria-hidden="true" />}
                {generating ? "Creating your redesign…" : error ? "Try again" : "Generate redesign"}
              </Button>
              <p role="status" className="text-center text-xs text-muted-foreground">
                {generating ? "Keep this page open while we work." : !hasCredit ? "You need one credit to generate." : !selectedImage ? "Add your room photo to continue." : !selectedStyle ? "Choose a style to continue." : "Uses 1 credit"}
              </p>
            </div>
          </section>
        </form>

        {result && output && (
          <section aria-labelledby="studio-result" className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Step 03</p>
                <h2 id="studio-result" tabIndex={-1} ref={resultHeading} className="mt-1 font-display text-3xl sm:text-4xl">Your redesign</h2>
                <p className="mt-1 text-sm text-muted-foreground">{result.style} · Compare it with your original room.</p>
              </div>
              <Button variant="outline" onClick={() => settingsHeading.current?.focus()} className="min-h-11">Edit design notes</Button>
            </div>
            <div className="flex flex-wrap gap-2 sm:hidden" role="group" aria-label="Compare room photos">
              <Button variant={view === "original" ? "default" : "outline"} type="button" aria-pressed={view === "original"} onClick={() => setView("original")} className="min-h-11">Original</Button>
              <Button variant={view === "redesign" ? "default" : "outline"} type="button" aria-pressed={view === "redesign"} onClick={() => setView("redesign")} className="min-h-11">Redesign</Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <figure className={view === "original" ? "" : "hidden sm:block"}>
                <div className="aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted"><img src={result.original} alt="Your room before the redesign" className="h-full w-full object-contain" /></div>
                <figcaption className="mt-2 text-sm font-medium text-muted-foreground">Original room</figcaption>
              </figure>
              <div className={view === "redesign" ? "" : "hidden sm:block"}>
                <GenerationCard key={output.id} id={output.id} imageUrl={output.imageUrl} isFavorite={output.isFavorite} onFavorite={toggleFavorite} />
              </div>
            </div>
            {result.images.length > 1 && (
              <div role="group" aria-label="Redesign variations" className="flex flex-wrap gap-2">
                {result.images.map((image, i) => <Button key={image.id} type="button" variant={selectedOutput === i ? "secondary" : "outline"} aria-pressed={selectedOutput === i} onClick={() => { setOutput(i); setView("redesign"); }}>Variation {i + 1}</Button>)}
              </div>
            )}
          </section>
        )}

        <section aria-labelledby="recent-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 id="recent-heading" className="font-display text-3xl">Recent designs</h2>
            <Button asChild variant="ghost" className="min-h-11"><Link href="/gallery">Open gallery <ArrowUpRight aria-hidden="true" className="size-4" /></Link></Button>
          </div>
          {recent.some((design) => design.generations.length) ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {recent.filter((design) => design.generations.length).slice(0, 4).map((design) => {
                const image = design.generations[0];
                return <GenerationCard key={image.id} id={image.id} imageUrl={image.imageUrl} isFavorite={image.isFavorite} onFavorite={toggleFavorite} />;
              })}
            </div>
          ) : <div className="flex items-center gap-3 rounded-xl border border-border p-4 text-sm text-muted-foreground"><ImageIcon aria-hidden="true" className="size-5 shrink-0 text-primary" /> Your recent redesigns will appear here.</div>}
        </section>
      </div>
    </DashboardLayout>
  );
}
