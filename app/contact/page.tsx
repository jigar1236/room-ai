import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, LifeBuoy, Mail } from "lucide-react";
import { MarketingLayout } from "@/components/marketing-layout";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact & support | RoomAI",
  description: "Find help with the studio or get in touch when email support is available.",
};

export default function ContactPage() {
  const supportEmail = process.env.ROOMAI_SUPPORT_EMAIL?.trim();
  const email = supportEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail) ? supportEmail : undefined;

  return (
    <MarketingLayout>
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 md:py-20">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-primary">RoomAI support</p>
          <h1 className="mt-4 font-display text-5xl font-medium tracking-tight sm:text-6xl">Get a hand with RoomAI.</h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">Whether a photo won’t upload or you can’t sign in, start with the options below.</p>
        </header>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <section className="flex flex-col items-start rounded-3xl border border-border bg-card p-6 sm:p-8">
            <BookOpen aria-hidden="true" className="size-6 text-primary" />
            <h2 className="mt-5 font-display text-2xl font-medium">Browse the help center</h2>
            <p className="mb-6 mt-2 text-sm leading-6 text-muted-foreground">Find tips for room photos, design instructions, sign-in, and credits.</p>
            <Button asChild className="mt-auto min-h-11"><Link href="/help">Open help center <ArrowUpRight aria-hidden="true" className="size-4" /></Link></Button>
          </section>
          <section className="flex flex-col items-start rounded-3xl border border-border bg-card p-6 sm:p-8">
            <Mail aria-hidden="true" className="size-6 text-primary" />
            <h2 className="mt-5 font-display text-2xl font-medium">Email support</h2>
            {email ? (
              <>
                <p className="mb-6 mt-2 text-sm leading-6 text-muted-foreground">Include a short description of the problem and any error message. Don’t send passwords or private photos.</p>
                <Button asChild variant="outline" className="mt-auto min-h-11"><a href={"mailto:" + email}>Open email app <ArrowUpRight aria-hidden="true" className="size-4" /></a></Button>
              </>
            ) : (
              <p className="mt-2 text-sm leading-6 text-muted-foreground">A support email isn’t available yet. In the meantime, use the help center to troubleshoot common problems.</p>
            )}
          </section>
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <LifeBuoy aria-hidden="true" className="size-4 text-primary" />
          Locked out?
          <Link href="/auth/forgot-password" className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">Reset your password</Link>
        </div>
      </div>
    </MarketingLayout>
  );
}
