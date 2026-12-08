"use client";

import { useState } from "react";
import { Download, Heart, Loader2, Maximize2, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface GenerationCardProps {
  id: string;
  imageUrl: string;
  isFavorite?: boolean;
  onFavorite?: (id: string) => void;
  onDownload?: (id: string, format: "png") => void;
  onDelete?: (id: string) => void;
  className?: string;
}

export function GenerationCard({ id, imageUrl, isFavorite = false, onFavorite, onDownload, onDelete, className }: GenerationCardProps) {
  const [preview, setPreview] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function download() {
    setDownloading(true);
    try {
      if (onDownload) { await onDownload(id, "png"); return; }
      const response = await fetch(imageUrl);
      if (!response.ok) throw new Error("Image unavailable");
      const blob = await response.blob();
      const extension = blob.type === "image/webp" ? "webp" : blob.type === "image/jpeg" ? "jpg" : "png";
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "roomai-design-" + id + "." + extension;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error("Could not download this redesign.");
    } finally {
      setDownloading(false);
    }
  }

  async function share() {
    if (!imageUrl.startsWith("https://")) return;
    try {
      if (navigator.share) await navigator.share({ title: "RoomAI redesign", url: imageUrl });
      else { await navigator.clipboard.writeText(imageUrl); toast.success("Link copied."); }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) toast.error("Could not share this redesign.");
    }
  }

  async function remove() {
    if (!onDelete) return;
    setDeleting(true);
    try { await onDelete(id); setConfirmDelete(false); }
    catch { toast.error("Could not delete this redesign."); }
    finally { setDeleting(false); }
  }

  return (
    <article className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}>
      <button type="button" onClick={() => setPreview(true)} aria-label="Open full-size redesign"
        className="relative block aspect-[4/3] w-full bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
        <img src={imageUrl} alt="RoomAI redesign" loading="lazy" className="h-full w-full object-contain" />
        <span className="absolute bottom-2 right-2 rounded-lg border border-border bg-background/95 p-2 text-foreground"><Maximize2 aria-hidden="true" className="size-4" /></span>
      </button>
      <div className="flex flex-wrap items-center gap-0.5 border-t border-border px-1.5 py-1">
        {onFavorite && <Button type="button" size="icon" variant="ghost" aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={isFavorite} onClick={() => onFavorite(id)} className="size-11">
          <Heart aria-hidden="true" className={cn("size-4", isFavorite && "fill-primary text-primary")} />
        </Button>}
        {imageUrl.startsWith("https://") && <Button type="button" size="icon" variant="ghost" aria-label="Share redesign" onClick={share} className="size-11"><Share2 aria-hidden="true" className="size-4" /></Button>}
        {onDelete && <Button type="button" size="icon" variant="ghost" aria-label="Delete redesign" onClick={() => setConfirmDelete(true)} className="size-11"><Trash2 aria-hidden="true" className="size-4" /></Button>}
        <Button type="button" variant="outline" onClick={download} disabled={downloading} className="ml-auto min-h-11">
          {downloading ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Download aria-hidden="true" />}
          Download
        </Button>
      </div>

      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent className="max-h-[92dvh] max-w-[calc(100%-1.5rem)] overflow-auto p-4 sm:max-w-3xl">
          <DialogHeader><DialogTitle className="font-display text-2xl">Your redesign</DialogTitle><DialogDescription>Full-size preview</DialogDescription></DialogHeader>
          <img src={imageUrl} alt="RoomAI redesign at full size" className="max-h-[65dvh] w-full rounded-lg bg-muted object-contain" />
          <DialogFooter><Button type="button" onClick={download} disabled={downloading}>Download</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmDelete} onOpenChange={(open) => !deleting && setConfirmDelete(open)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete this redesign?</DialogTitle><DialogDescription>This removes the image from your gallery. It cannot be undone.</DialogDescription></DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setConfirmDelete(false)} disabled={deleting}>Cancel</Button>
            <Button type="button" variant="destructive" onClick={remove} disabled={deleting}>{deleting ? "Deleting…" : "Delete redesign"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  );
}
