"use client";

import { useState } from "react";
import { Download, Heart, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import * as Alert from "@radix-ui/react-alert-dialog";
import { cn } from "@/lib/utils";

interface GalleryImage {
  id: string;
  imageUrl: string;
  isFavorite: boolean;
  createdAt: string;
}

export interface GalleryDesign {
  id: string;
  originalUrl: string;
  style: string | null;
  roomType: string;
  createdAt: string;
  generations: GalleryImage[];
}

function humanize(value: string | null, fallback: string) {
  if (!value) return fallback;
  const label = value.toLowerCase().replaceAll("_", " ").trim();
  return label ? label[0].toUpperCase() + label.slice(1) : fallback;
}

function GalleryCard({ image, design, onFavorite, onDeleteImage }: {
  image: GalleryImage;
  design: GalleryDesign;
  onFavorite: (id: string) => Promise<void>;
  onDeleteImage: (id: string) => Promise<void>;
}) {
  const [isFavoritePending, setIsFavoritePending] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeError, setRemoveError] = useState("");
  const [showOriginal, setShowOriginal] = useState(false);
  const style = humanize(design.style, "Room redesign");
  const room = humanize(design.roomType, "Room");

  async function download() {
    setIsDownloading(true);
    try {
      const response = await fetch(image.imageUrl);
      if (!response.ok) throw new Error("Download request failed");
      const blob = await response.blob();
      const extension = ({
        "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/avif": "avif",
      } as Record<string, string>)[blob.type];
      if (!extension) throw new Error("Unsupported image response");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `roomai-redesign-${image.id}.${extension}`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
    } catch {
      toast.error("Couldn’t download this image. Try again.");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <Dialog onOpenChange={open => { if (!open) setShowOriginal(false); }}>
        <DialogTrigger asChild>
          <button type="button" className="group block w-full overflow-hidden bg-muted text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" aria-label={`View ${style} ${room.toLowerCase()} redesign`}>
            <img loading="lazy" decoding="async" src={image.imageUrl} alt={`${style} ${room.toLowerCase()} redesign`} className="aspect-[4/3] w-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-[1.025]" />
          </button>
        </DialogTrigger>
        <DialogContent className="max-h-[92dvh] max-w-[calc(100%_-_1rem)] overflow-y-auto sm:max-w-3xl">
          <DialogHeader className="pr-7">
            <DialogTitle className="font-display text-2xl">{style}</DialogTitle>
            <DialogDescription>{room} redesign</DialogDescription>
          </DialogHeader>
          {design.originalUrl && (
            <div className="grid grid-cols-2 gap-2" aria-label="Compare room photos">
              <Button type="button" className="h-10" variant={showOriginal ? "default" : "outline"} aria-pressed={showOriginal} onClick={() => setShowOriginal(true)}>Original</Button>
              <Button type="button" className="h-10" variant={!showOriginal ? "default" : "outline"} aria-pressed={!showOriginal} onClick={() => setShowOriginal(false)}>Redesign</Button>
            </div>
          )}
          <img src={showOriginal && design.originalUrl ? design.originalUrl : image.imageUrl} alt={showOriginal ? "Original room photo" : "Generated room redesign"} className="max-h-[62dvh] w-full rounded-xl bg-muted object-contain" />
        </DialogContent>
      </Dialog>

      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 p-3.5 sm:px-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold">{style}</h3>
          <p className="text-xs leading-5 text-muted-foreground">{room}</p>
        </div>
        <div className="flex gap-0.5">
          <Button
            type="button" variant="ghost" size="icon" className="size-11"
            aria-label={image.isFavorite ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={image.isFavorite} disabled={isFavoritePending}
            onClick={async () => {
              setIsFavoritePending(true);
              try { await onFavorite(image.id); } finally { setIsFavoritePending(false); }
            }}
          >
            <Heart aria-hidden="true" className={cn("size-4", image.isFavorite && "fill-current text-primary")} />
          </Button>
          <Button type="button" variant="ghost" size="icon" className="size-11" aria-label="Download image" disabled={isDownloading} onClick={() => void download()}>
            <Download aria-hidden="true" className="size-4" />
          </Button>
          <Alert.Root open={confirmOpen} onOpenChange={open => {
            if (isRemoving) return;
            setConfirmOpen(open);
            if (!open) setRemoveError("");
          }}>
            <Alert.Trigger asChild>
              <Button type="button" variant="ghost" size="icon" className="size-11" aria-label="Remove from gallery">
                <Trash2 aria-hidden="true" className="size-4" />
              </Button>
            </Alert.Trigger>
            <Alert.Portal>
              <Alert.Overlay className="fixed inset-0 z-50 bg-black/50" />
              <Alert.Content className="fixed left-1/2 top-1/2 z-50 w-[min(calc(100%_-_2rem),28rem)] -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-2xl border border-border bg-background p-5 shadow-lg sm:p-6">
              <div className="space-y-2">
                <Alert.Title className="font-display text-2xl">Remove this redesign?</Alert.Title>
                <Alert.Description className="text-sm leading-6 text-muted-foreground">
                  The generated image will be removed from your gallery. This won’t remove the original room photo.
                </Alert.Description>
              </div>
              {removeError && <p role="alert" className="text-sm text-destructive">{removeError}</p>}
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Alert.Cancel asChild><Button type="button" variant="outline" className="h-11" disabled={isRemoving}>Keep image</Button></Alert.Cancel>
                <Alert.Action asChild><Button type="button" variant="destructive" className="h-11"
                  disabled={isRemoving}
                  onClick={async event => {
                    event.preventDefault();
                    setRemoveError("");
                    setIsRemoving(true);
                    try {
                      await onDeleteImage(image.id);
                      setConfirmOpen(false);
                    } catch {
                      setRemoveError("RoomAI couldn’t remove this image. Try again.");
                    } finally {
                      setIsRemoving(false);
                    }
                  }}
                >{isRemoving ? "Removing…" : "Remove image"}</Button></Alert.Action>
              </div>
            </Alert.Content>
            </Alert.Portal>
          </Alert.Root>
        </div>
      </div>
    </article>
  );
}

export function Gallery({ designs, onFavorite, onDeleteImage }: {
  designs: GalleryDesign[];
  onFavorite: (id: string) => Promise<void>;
  onDeleteImage: (id: string) => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [style, setStyle] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const query = search.trim().toLowerCase();
  const styles = [...new Set(designs.map(design => design.style).filter((value): value is string => Boolean(value)))];
  const items = designs.flatMap(design => design.generations.map(image => ({ image, design }))).filter(({ image, design }) => {
    if (favoritesOnly && !image.isFavorite) return false;
    if (style && style !== design.style) return false;
    return !query || `${humanize(design.style, "Room redesign")} ${humanize(design.roomType, "Room")}`.toLowerCase().includes(query);
  });

  return (
    <section aria-label="Saved redesigns" className="space-y-5">
      <div className="grid gap-3 rounded-xl border border-border bg-card p-3 sm:grid-cols-[minmax(10rem,1fr)_minmax(8rem,auto)_auto] sm:p-4">
        <div className="relative">
          <label htmlFor="gallery-search" className="sr-only">Search room types and styles</label>
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
          <Input id="gallery-search" type="search" placeholder="Search saved designs" className="h-11 pl-9" value={search} onChange={event => setSearch(event.target.value)} />
        </div>
        <label className="min-w-0">
          <span className="sr-only">Filter by style</span>
          <select className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring" value={style} onChange={event => setStyle(event.target.value)}>
            <option value="">All styles</option>
            {styles.map(value => <option key={value} value={value}>{humanize(value, "Room redesign")}</option>)}
          </select>
        </label>
        <Button type="button" className="h-11 gap-2" aria-pressed={favoritesOnly} variant={favoritesOnly ? "default" : "outline"} onClick={() => setFavoritesOnly(value => !value)}>
          <Heart aria-hidden="true" className="size-4" /> Favorites
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">{items.length} {items.length === 1 ? "redesign" : "redesigns"} shown</p>
      {items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map(({ image, design }) => <GalleryCard key={image.id} image={image} design={design} onFavorite={onFavorite} onDeleteImage={onDeleteImage} />)}
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card px-5 py-10 text-center">
          <h2 className="font-display text-2xl">No matching designs</h2>
          <p className="mt-2 text-sm text-muted-foreground">Try clearing your search or choosing another filter.</p>
          <Button type="button" variant="outline" className="mt-4 h-11" onClick={() => { setSearch(""); setStyle(""); setFavoritesOnly(false); }}>Clear filters</Button>
        </div>
      )}
    </section>
  );
}
