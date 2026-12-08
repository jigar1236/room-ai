import { MarketingLayout } from "@/components/marketing-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  Sparkles,
  Upload,
  Palette,
  Wand2,
  ArrowRight,
  Check,
} from "lucide-react";

const features = [
  {
    icon: Upload,
    title: "Upload Any Room",
    description:
      "Simply upload a photo of your room and let our AI analyze the space and layout.",
  },
  {
    icon: Palette,
    title: "Choose Your Style",
    description:
      "Select from 12+ curated design styles, from Modern Minimalist to Japanese Zen.",
  },
  {
    icon: Wand2,
    title: "AI Transformation",
    description:
      "Watch as our AI reimagines your space with new furniture, colors, and decor.",
  },
  {
    icon: Sparkles,
    title: "Preview the Result",
    description:
      "Preview your redesigned room before making changes in real life.",
  },
];

export default function HomePage() {
  return (
    <MarketingLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="absolute inset-0 texture-overlay" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative">
          <div className="text-center max-w-4xl mx-auto">
            <Badge
              variant="secondary"
              className="mb-6 bg-primary/10 border-primary/20 text-primary"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              AI-Powered Interior Design
            </Badge>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-foreground tracking-tight text-balance animate-fade-in">
              Transform your space with{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">
                AI magic
              </span>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty animate-fade-in stagger-1">
              Upload a room photo, choose a style, and preview an AI-generated redesign.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in stagger-2">
              <Button
                size="lg"
                asChild
                className="btn-shine bg-gradient-to-r from-primary to-emerald-600 text-base"
              >
                <Link href="/auth/signup">
                  Create an account
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="text-base bg-transparent"
              >
                <Link href="/pricing">View Pricing</Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground animate-fade-in stagger-3">
              No credit card required to create an account.
            </p>
          </div>

          <div className="mt-16 relative animate-fade-in-up stagger-4">
            <div className="aspect-video max-w-5xl mx-auto rounded-2xl overflow-hidden shadow-luxury-lg border border-border glass">
              <img
                src="/modern-living-room-ai-transformation-before-after.jpg"
                alt="RoomAI transformation example"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 relative">
        <div className="absolute inset-0 texture-overlay" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">
              How it works
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Transform any room in four simple steps
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className={`relative p-6 rounded-2xl glass glass-hover gradient-border animate-fade-in stagger-${index + 1}`}
              >
                <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-gradient-to-br from-primary to-emerald-600 text-primary-foreground flex items-center justify-center text-sm font-bold shadow-lg">
                  {index + 1}
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Highlight */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="animate-fade-in">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">
                See the transformation instantly
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Our advanced AI understands spatial relationships, lighting, and
                design principles to create photorealistic transformations.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  "Photorealistic AI-generated images",
                  "Use your room photo as the reference",
                  "12+ curated design styles",
                  "Download in PNG or JPG format",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                      <Check className="w-3 h-3 text-primary" />
                    </div>
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
              <Button className="mt-8 btn-shine" size="lg" asChild>
                <Link href="/dashboard">Try it Now</Link>
              </Button>
            </div>
            <div className="relative animate-fade-in-up">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-luxury-lg glass gradient-border">
                <img
                  src="/bedroom-before-after-transformation-ai-interior-de.jpg"
                  alt="Before and after transformation"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary/20 via-primary/10 to-emerald-600/20 relative">
        <div className="absolute inset-0 texture-overlay" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">
            Ready to transform your space?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Try a new style on a photo of your own room.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" asChild className="btn-shine text-base">
              <Link href="/auth/signup">
                Create an account
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-base">
              <Link href="/contact">Contact Sales</Link>
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
