"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowUpRight, Images, LoaderCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Gallery, type GalleryDesign } from "@/components/gallery";
import { Button } from "@/components/ui/button";

type LoadState = "loading" | "ready" | "error";

export default function GalleryPage() {
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  const [designs, setDesigns] = useState<GalleryDesign[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);

  const loadDesigns = useCallback(async (pageNumber = 1, signal?: AbortSignal) => {
    const append = pageNumber > 1;
    if (append) {
      setIsLoadingMore(true);
      setLoadMoreError(false);
    } else {
      setLoadState("loading");
    }
    try {
      const response = await fetch(`/api/designs?page=${pageNumber}&limit=20`, { signal });
      if (!response.ok) throw new Error("Gallery request failed");

      const data = await response.json() as {
        designs?: GalleryDesign[];
        pagination?: { page: number; pages: number };
      };
      if (!Array.isArray(data.designs)) throw new Error("Unexpected gallery response");
      const next = data.designs;
      setDesigns(previous => append
        ? [...previous, ...next.filter(design => !previous.some(current => current.id === design.id))]
        : next);
      setPage(pageNumber);
      setHasMore(data.pagination ? data.pagination.page < data.pagination.pages : false);
      setLoadState("ready");
    } catch {
      if (signal?.aborted) return;
      if (append) setLoadMoreError(true);
      else setLoadState("error");
    } finally {
      if (append && !signal?.aborted) setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (status !== "authenticated" || !userId) return;
    const controller = new AbortController();
    void loadDesigns(1, controller.signal);
    return () => controller.abort();
  }, [loadDesigns, status, userId]);

  async function toggleFavorite(imageId: string) {
    try {
      const response = await fetch("/api/designs/favorite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageId }),
      });
      if (!response.ok) throw new Error("Favorite request failed");
      const { isFavorite } = await response.json() as { isFavorite: boolean };
      if (typeof isFavorite !== "boolean") throw new Error("Unexpected favorite response");
      setDesigns(previous => previous.map(design => ({
        ...design,
        generations: design.generations.map(image => image.id === imageId ? { ...image, isFavorite } : image),
      })));
    } catch {
      toast.error("Couldn’t update your favorites. Try again.");
    }
  }

  async function deleteImage(imageId: string) {
    const response = await fetch(`/api/designs/images?imageId=${encodeURIComponent(imageId)}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Couldn’t remove this design. Try again.");
    setDesigns(previous => previous.map(design => ({
      ...design,
      generations: design.generations.filter(image => image.id !== imageId),
    })));
    toast.success("Design removed from your gallery");
  }

  const hasImages = designs.some(design => design.generations.length > 0);

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-7 sm:space-y-10">
        <header className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your workspace</p>
            <h1 className="font-display text-4xl leading-none tracking-tight text-foreground sm:text-5xl">Gallery</h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
              Revisit your redesigns, compare them with the original room, and keep the ideas you love.
            </p>
          </div>
          {status === "authenticated" && <Button asChild className="h-11 w-full gap-2 sm:w-auto">
            <Link href="/dashboard"><Plus aria-hidden="true" className="size-4" /> New redesign</Link>
          </Button>}
        </header>

        {status === "unauthenticated" || (status === "authenticated" && !userId) ? (
          <section className="space-y-3 rounded-2xl border border-border bg-card p-6 sm:p-8">
            <h2 className="font-display text-2xl">Sign in to see your gallery</h2>
            <Button asChild className="h-11"><Link href="/auth/signin">Sign in</Link></Button>
          </section>
        ) : status === "loading" || loadState === "loading" ? (
          <div role="status" className="flex min-h-56 items-center justify-center gap-3 rounded-2xl border border-border bg-card px-5 text-sm text-muted-foreground">
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-primary motion-reduce:animate-none" /> Loading your designs…
          </div>
        ) : loadState === "error" ? (
          <div role="alert" className="space-y-3 rounded-2xl border border-border bg-card p-6 sm:p-8">
            <h2 className="font-display text-2xl">Your gallery couldn’t load</h2>
            <p className="text-sm text-muted-foreground">No designs were removed. Try reloading your gallery.</p>
            <Button variant="outline" className="mt-1 h-11" onClick={() => void loadDesigns()}>Try again</Button>
          </div>
        ) : (
          <>
            {hasImages ? (
              <Gallery designs={designs} onFavorite={toggleFavorite} onDeleteImage={deleteImage} />
            ) : (
              <section className="rounded-2xl border border-border bg-card px-6 py-12 text-center sm:py-16">
                <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-muted text-primary">
                  <Images aria-hidden="true" className="size-5" />
                </div>
                <h2 className="font-display text-3xl">Make room for your first idea.</h2>
                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                  Start with a room photo. Your redesigns will appear here once they’re ready.
                </p>
                <Button asChild variant="outline" className="mt-6 h-11 gap-2">
                  <Link href="/dashboard">Open the studio <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
                </Button>
              </section>
            )}
            {hasMore && (
              <div className="flex flex-col items-center gap-2">
                {loadMoreError && <p role="alert" className="text-sm text-destructive">More designs couldn’t load.</p>}
                <Button variant="outline" className="h-11" disabled={isLoadingMore} onClick={() => void loadDesigns(page + 1)}>
                  {isLoadingMore ? "Loading more…" : loadMoreError ? "Retry loading more" : "Load more designs"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
