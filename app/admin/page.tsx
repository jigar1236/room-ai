import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Button } from "@/components/ui/button";
import { requireAuth } from "@/lib/auth";

export default async function AdminPage() {
  await requireAuth();

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">
        <header className="border-b border-border pb-6 sm:pb-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">RoomAI operations</p>
          <h1 className="font-display text-4xl leading-none tracking-tight sm:text-5xl">Administration</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">The operations console isn’t available in this workspace.</p>
        </header>
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <div className="mb-4 grid size-11 place-items-center rounded-full bg-muted text-primary">
            <LockKeyhole className="size-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl">Administrative tools are offline</h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
            User management, revenue reports, and subscription controls aren’t connected here.
          </p>
          <Button variant="outline" asChild className="mt-5 h-11 gap-2">
            <Link href="/dashboard"><ArrowLeft aria-hidden="true" className="size-4" /> Back to studio</Link>
          </Button>
        </section>
      </div>
    </DashboardLayout>
  );
}
