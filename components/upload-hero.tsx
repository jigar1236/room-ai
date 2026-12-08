"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const formats = ["image/jpeg", "image/png", "image/webp"];
// Leave room for multipart overhead on Vercel's request size limit.
const maxBytes = 4 * 1024 * 1024;

interface UploadHeroProps {
  onImageSelect: (file: File, preview: string) => void;
  onImageRemove?: () => void;
  isUploading?: boolean;
  className?: string;
}

export function UploadHero({ onImageSelect, onImageRemove, isUploading, className }: UploadHeroProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [filename, setFilename] = useState("");
  const [dragging, setDragging] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const selection = useRef(0);

  function clear() {
    selection.current++;
    setPreview(null);
    setFilename("");
    setError("");
    setReading(false);
    if (input.current) input.current.value = "";
    onImageRemove?.();
  }

  function pick(file?: File) {
    if (!file || isUploading) return;
    clear();
    const id = selection.current;
    if (!formats.includes(file.type) || !file.size || file.size > maxBytes) {
      setError("Choose a JPEG, PNG, or WebP photo up to 4 MB.");
      return;
    }
    setReading(true);
    const reader = new FileReader();
    reader.onerror = () => {
      if (id !== selection.current) return;
      setReading(false);
      setError("This photo could not be opened. Choose another file.");
    };
    reader.onload = () => {
      if (id !== selection.current || typeof reader.result !== "string") return;
      setReading(false);
      setPreview(reader.result);
      setFilename(file.name);
      onImageSelect(file, reader.result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className={cn("space-y-3", className)} aria-busy={reading || isUploading}>
      <input ref={input} type="file" accept={formats.join(",")} className="hidden" aria-label="Choose a room photo"
        disabled={isUploading} onChange={(event) => { pick(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
      {preview ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-background">
          <div className="aspect-[4/3] max-h-80 bg-muted sm:aspect-video">
            <img src={preview} alt="Your original room photo" className="h-full w-full object-contain" />
          </div>
          <div className="flex flex-wrap items-center gap-2 p-3 sm:p-4">
            <p className="min-w-0 flex-1 truncate text-sm font-medium">{filename}</p>
            <Button type="button" size="sm" variant="outline" onClick={() => input.current?.click()} disabled={isUploading || reading} className="min-h-11">
              Replace
            </Button>
            <Button type="button" size="icon" variant="ghost" onClick={clear} disabled={isUploading} aria-label="Remove room photo" className="size-11">
              <X aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : (
        <div className={cn("flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/40 p-5 text-center sm:p-8", dragging && "border-primary bg-primary/5")}
          onDragOver={(event) => { event.preventDefault(); if (!isUploading) setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => { event.preventDefault(); setDragging(false); pick(event.dataTransfer.files[0]); }}>
          <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary"><ImagePlus aria-hidden="true" className="size-5" /></span>
          <p className="mt-4 font-medium">Choose a room photo</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">Use a well-lit, wide photo. JPEG, PNG, or WebP up to 4 MB.</p>
          <Button type="button" onClick={() => input.current?.click()} disabled={reading || isUploading} className="mt-5 min-h-11">
            {reading ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Upload aria-hidden="true" />}
            {reading ? "Opening photo…" : "Browse photos"}
          </Button>
          <p className="mt-3 hidden text-xs text-muted-foreground sm:block">Or drop the photo here</p>
        </div>
      )}
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}
