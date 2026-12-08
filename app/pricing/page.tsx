import Link from "next/link";
import { MarketingLayout } from "@/components/marketing-layout";
import { Button } from "@/components/ui/button";

export default function PricingPage() {
  return (
    <MarketingLayout>
      <section className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-4xl font-bold">Try RoomAI</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Create an account to try a room redesign. Paid plans and credit purchases are not available yet.
        </p>
        <Button asChild className="mt-8">
          <Link href="/auth/signup">Create an account</Link>
        </Button>
      </section>
    </MarketingLayout>
  );
}
