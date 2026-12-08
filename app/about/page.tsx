import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ImagePlus, PanelTop, SlidersHorizontal } from "lucide-react";
import { MarketingLayout } from "@/components/marketing-layout";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About RoomAI",
  description: "A room-design studio for trying out ideas before making changes.",
};

const principles = [
  { icon: ImagePlus, title: "Start with your space", description: "Use a photo of the room you already have, not an empty canvas." },
  { icon: SlidersHorizontal, title: "Be specific", description: "Choose a style and tell the studio what to keep, change, or leave alone." },
  { icon: PanelTop, title: "Decide with a preview", description: "Use each AI redesign as a visual concept, not as a construction plan." },
];

export default function AboutPage() {
  return (
    <MarketingLayout>
      <section className="mx-auto grid w-full max-w-6xl gap-8 px-5 pb-12 pt-12 sm:px-8 md:grid-cols-[1fr_1.05fr] md:items-center md:gap-12 md:py-20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-primary">About RoomAI</p>
          <h1 className="mt-4 max-w-2xl font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">Try the idea before you move the furniture.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
            RoomAI is a design studio for the early decisions: a different wall color, a calmer palette, or a whole new direction for a familiar room.
          </p>
          <Button asChild size="lg" className="mt-7 min-h-11">
            <Link href="/dashboard">Open studio <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
          </Button>
        </div>
        <figure className="overflow-hidden rounded-3xl border border-border bg-card">
          {/* Project-owned illustrative design asset. */}
          <img src="/scandinavian-living-room.png" alt="Scandinavian-style living room with a light palette and natural materials" className="aspect-[5/4] w-full object-cover" />
          <figcaption className="border-t border-border px-4 py-3 text-sm text-muted-foreground sm:px-5">Illustrative style inspiration</figcaption>
        </figure>
      </section>
      <section aria-labelledby="principles-heading" className="border-t border-border">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <h2 id="principles-heading" className="font-display text-3xl font-medium tracking-tight sm:text-4xl">From room photo to design direction</h2>
          <ol className="mt-7 grid gap-3 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, description }, index) => (
              <li key={title} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <Icon aria-hidden="true" className="size-5 text-primary" />
                  <span className="text-xs font-semibold tabular-nums text-muted-foreground">0{index + 1}</span>
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </MarketingLayout>
  );
}
