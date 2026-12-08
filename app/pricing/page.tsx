import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, CreditCard, ImagePlus } from "lucide-react";
import { MarketingLayout } from "@/components/marketing-layout";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Studio access | RoomAI",
  description: "Start with RoomAI studio access. Paid plans are not available yet.",
};

const features = ["Upload a room photo", "Explore styles and add your instructions", "Compare your redesign with the original"];

export default function PricingPage() {
  return (
    <MarketingLayout>
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 md:py-20">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-primary">Studio access</p>
          <h1 className="mt-4 font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">Start with a room, not a plan.</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">Create a RoomAI account to try the studio. You don’t need a payment card to sign up.</p>
        </header>
        <div className="mt-8 grid gap-4 md:grid-cols-[1.15fr_1fr]">
          <section className="rounded-3xl border border-primary/30 bg-card p-6 sm:p-8">
            <ImagePlus aria-hidden="true" className="size-6 text-primary" />
            <h2 className="mt-5 font-display text-3xl font-medium">Try the studio</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6">
              {features.map((feature) => <li key={feature} className="flex items-start gap-3"><Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />{feature}</li>)}
            </ul>
            <Button asChild size="lg" className="mt-7 min-h-11">
              <Link href="/auth/signup">Create an account <ArrowRight aria-hidden="true" className="size-4" /></Link>
            </Button>
          </section>
          <section className="rounded-3xl border border-border bg-muted/40 p-6 sm:p-8">
            <CreditCard aria-hidden="true" className="size-6 text-primary" />
            <h2 className="mt-5 font-display text-3xl font-medium">Paid access</h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">Subscriptions and credit purchases are not available yet. Your current credit balance appears in the studio.</p>
            <Link href="/checkout" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline">
              View checkout status <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </section>
        </div>
        <p className="mt-7 text-sm text-muted-foreground">
          Already have an account? <Link href="/auth/signin" className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">Sign in</Link>
        </p>
      </div>
    </MarketingLayout>
  );
}
