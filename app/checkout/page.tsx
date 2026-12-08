import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CreditCard } from "lucide-react";
import { MarketingLayout } from "@/components/marketing-layout";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Checkout status | RoomAI",
  description: "RoomAI is not accepting payments yet.",
};

export default function CheckoutPage() {
  return (
    <MarketingLayout>
      <div className="mx-auto w-full max-w-2xl px-5 py-10 sm:px-8 md:py-16">
        <Link href="/pricing" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to studio access
        </Link>
        <section aria-labelledby="checkout-title" className="mt-5 rounded-3xl border border-border bg-card p-6 sm:p-10">
          <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-muted/50">
            <CreditCard aria-hidden="true" className="size-5 text-primary" />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[.2em] text-primary">Checkout status</p>
          <h1 id="checkout-title" className="mt-3 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl">Checkout isn’t open yet.</h1>
          <p className="mt-4 max-w-md text-base leading-7 text-muted-foreground">RoomAI isn’t accepting payments for credits or subscriptions. You can return to the studio without entering any payment details.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild className="min-h-11"><Link href="/dashboard">Open studio <ArrowRight aria-hidden="true" className="size-4" /></Link></Button>
            <Button asChild variant="outline" className="min-h-11"><Link href="/help#credits">Credit questions</Link></Button>
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}
