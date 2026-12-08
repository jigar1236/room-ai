import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, ImagePlus, KeyRound, Wallet } from "lucide-react";
import { MarketingLayout } from "@/components/marketing-layout";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Help center | RoomAI",
  description: "Get help with room photos, design instructions, sign-in, and credits.",
};

const topics = [
  { icon: ImagePlus, href: "#photos", label: "Photos & designs", detail: "Upload, describe an edit, and save the result." },
  { icon: KeyRound, href: "#account", label: "Sign-in", detail: "Verify your email or recover your password." },
  { icon: Wallet, href: "#credits", label: "Credits & payments", detail: "See your balance and what is available." },
];

const sections = [
  { id: "photos", title: "Photos & designs", items: [
    ["What photo should I use?", "Start with a clear JPEG, PNG, or WebP photo. Stand back so the main walls and furniture are in the frame. Avoid photos that reveal people, addresses, or other private details."],
    ["How should I write my instructions?", "Tell RoomAI what should change and what must stay. For example: keep the sofa and floor, paint only the far wall sage, and add a floor lamp beside the sofa."],
    ["What if a design does not finish?", "Check your connection, then retry from the studio. If the problem continues, write down the error and when it occurred. Do not upload a sensitive photo as a troubleshooting example."],
    ["Where are my saved designs?", "Open Gallery to see saved designs. Use the image controls to view, favorite, or download the versions you want to keep."],
  ] },
  { id: "account", title: "Sign-in", items: [
    ["Why can’t I sign in with my email?", "Use the email you registered with and complete email verification first. Look in your spam folder if the verification message does not appear."],
    ["How can I reset my password?", "Open the sign-in screen and choose Forgot password. Enter your registered email, then follow the instructions in the reset email."],
  ] },
  { id: "credits", title: "Credits & payments", items: [
    ["Where can I see my credits?", "Your current credit balance is in the studio. Review the displayed cost before starting a redesign."],
    ["Can I buy more credits or start a subscription?", "Not yet. Paid plans and credit purchases are currently unavailable."],
  ] },
];

export default function HelpPage() {
  return (
    <MarketingLayout>
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-primary">RoomAI support</p>
          <h1 className="mt-4 font-display text-5xl font-medium tracking-tight sm:text-6xl">How can we help?</h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">Practical answers for everything from your first room photo to getting back into your account.</p>
        </header>
        <nav aria-label="Help topics" className="mt-8 grid gap-3 sm:grid-cols-3">
          {topics.map(({ icon: Icon, href, label, detail }) => (
            <a key={href} href={href} className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              <div className="flex items-center justify-between gap-3"><Icon aria-hidden="true" className="size-5 text-primary" /><ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground group-hover:text-primary" /></div>
              <span className="mt-4 block font-semibold">{label}</span>
              <span className="mt-1 block text-sm leading-6 text-muted-foreground">{detail}</span>
            </a>
          ))}
        </nav>
        <div className="mt-12 space-y-10">
          {sections.map(({ id, title, items }) => (
            <section key={id} id={id} className="scroll-mt-28" aria-labelledby={id + "-heading"}>
              <h2 id={id + "-heading"} className="font-display text-3xl font-medium tracking-tight">{title}</h2>
              <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
                {items.map(([question, answer]) => (
                  <details key={question} className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary sm:px-5 sm:text-base [&::-webkit-details-marker]:hidden">
                      {question}<ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="max-w-3xl px-4 pb-5 text-sm leading-6 text-muted-foreground sm:px-5 sm:text-base">{answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <p className="text-sm text-muted-foreground">Need more help with a problem?</p>
          <Button asChild variant="outline" className="min-h-11"><Link href="/contact">Support options <ArrowUpRight aria-hidden="true" className="size-4" /></Link></Button>
        </div>
      </div>
    </MarketingLayout>
  );
}
