import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, ImagePlus, SlidersHorizontal, SplitSquareHorizontal } from "lucide-react";
import { MarketingLayout } from "@/components/marketing-layout";
import { Button } from "@/components/ui/button";

const steps = [
  { title:"Start with your room", copy:"Upload a well-lit photo that shows the space you want to redesign.", icon:ImagePlus },
  { title:"Give it a direction", copy:"Pick a style, then describe what should change and what should stay.", icon:SlidersHorizontal },
  { title:"Compare the new look", copy:"See the original alongside your redesign. Refine the instructions or keep the concept.", icon:SplitSquareHorizontal },
];

const styles = [
  { name:"Modern minimalist", image:"/modern-minimalist-living-room.jpg", detail:"Clean lines · soft neutrals" },
  { name:"Japanese Zen", image:"/japanese-zen-interior.jpg", detail:"Natural textures · calm tones" },
  { name:"Industrial", image:"/industrial-loft-interior.jpg", detail:"Raw materials · warm light" },
];

export default function HomePage() {
  return (
    <MarketingLayout>
      <section className="mx-auto grid max-w-[1440px] items-center gap-9 px-4 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:px-12 lg:pb-20 lg:pt-16">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            <span className="size-1.5 rounded-full bg-primary" /> AI interior design studio
          </div>
          <h1 className="mt-5 max-w-[12ch] font-display text-[clamp(2.7rem,6vw,5.6rem)] font-normal leading-[0.99] tracking-[-0.055em]">
            Same room. <em className="font-normal text-primary">Another way to live in it.</em>
          </h1>
          <p className="mt-5 max-w-[34rem] text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Upload a photo of your room. Tell RoomAI what to keep and what to change. See a new look before deciding what to paint, buy, or move.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="min-h-12 rounded-full px-6"><Link href="/dashboard">Design my room <ArrowUpRight aria-hidden="true" className="size-4" /></Link></Button>
            <Button asChild size="lg" variant="outline" className="min-h-12 rounded-full bg-transparent px-5"><Link href="#how-it-works">How it works <ArrowDown aria-hidden="true" className="size-4" /></Link></Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">A concept to help you decide, not a contractor’s blueprint.</p>
        </div>
        <figure className="relative min-w-0 overflow-hidden rounded-[1.5rem] border bg-secondary p-2.5 sm:p-3.5">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[1rem] bg-muted lg:max-h-[34rem]">
            <Image src="/modern-minimalist-living-room.jpg" alt="A minimalist living room with tall windows, a neutral sofa and warm timber furniture" fill priority sizes="(max-width: 1023px) 100vw, 54vw" className="object-cover" />
          </div>
          <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1.5 pb-0.5 pt-3.5 text-xs text-muted-foreground sm:px-2">
            <span className="font-semibold text-foreground">Design inspiration</span><span>Living room / Modern minimalist</span>
          </figcaption>
        </figure>
      </section>

      <section id="how-it-works" className="scroll-mt-24 border-y bg-card">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-normal tracking-tight sm:text-5xl">From a photo to a new direction</h2>
          <ol className="mt-7 grid gap-3 md:grid-cols-3">
            {steps.map(({title,copy,icon:Icon}, i) => (
              <li key={title} className="rounded-2xl border bg-background p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-accent text-primary"><Icon aria-hidden="true" className="size-5" /></span>
                  <span className="text-xs font-semibold text-muted-foreground">0{i + 1}</span>
                </div>
                <h3 className="text-base font-semibold sm:text-lg">{title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Find your style</p>
            <h2 className="mt-3 font-display text-3xl font-normal tracking-tight sm:text-5xl">Pick a starting point</h2>
          </div>
          <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-primary hover:underline">Open the studio <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {styles.map(({ name,image,detail }) => (
            <figure key={name} className="min-w-0 overflow-hidden rounded-2xl border bg-card">
              <div className="relative aspect-[16/10] bg-muted"><Image src={image} alt={name + " interior inspiration"} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" /></div>
              <figcaption className="px-4 pb-4 pt-3.5"><p className="font-semibold">{name}</p><p className="mt-1 text-sm text-muted-foreground">{detail}</p></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start gap-6 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <div>
            <h2 className="font-display text-3xl font-normal sm:text-4xl">Ready to try it in your room?</h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-primary-foreground/85">Start with one photo and one thing you’d like to change.</p>
          </div>
          <Button asChild size="lg" variant="secondary" className="min-h-12 rounded-full px-6"><Link href="/dashboard">Design my room <ArrowUpRight aria-hidden="true" className="size-4" /></Link></Button>
        </div>
      </section>
    </MarketingLayout>
  );
}
