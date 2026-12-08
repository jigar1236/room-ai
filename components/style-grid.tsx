"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { StyleType } from "@prisma/client";

export interface StyleOption {
  id: StyleType;
  name: string;
  description: string;
  thumbnail: string;
}

export const DESIGN_STYLES: StyleOption[] = [
  {
    id: "MODERN_MINIMALIST",
    name: "Modern Minimalist",
    description: "Clean lines, neutral colors, functional simplicity",
    thumbnail: "/modern-minimalist-interior.png",
  },
  {
    id: "SCANDINAVIAN",
    name: "Scandinavian",
    description: "Light woods, cozy textures, natural light",
    thumbnail: "/scandinavian-interior.png",
  },
  {
    id: "INDUSTRIAL",
    name: "Industrial",
    description: "Exposed brick, metal accents, urban edge",
    thumbnail: "/industrial-interior.png",
  },
  {
    id: "BOHEMIAN",
    name: "Bohemian",
    description: "Eclectic patterns, rich colors, global influences",
    thumbnail: "/bohemian-interior.png",
  },
  {
    id: "MID_CENTURY_MODERN",
    name: "Mid-Century Modern",
    description: "Retro charm with organic curves",
    thumbnail: "/mid-century-modern-living-room.png",
  },
  {
    id: "COASTAL",
    name: "Coastal",
    description: "Beach-inspired blues, whites, natural textures",
    thumbnail: "/coastal-interior-design.jpg",
  },
  {
    id: "TRADITIONAL",
    name: "Traditional",
    description: "Timeless elegance with rich fabrics",
    thumbnail: "/traditional-interior.png",
  },
  {
    id: "JAPANESE_ZEN",
    name: "Japanese Zen",
    description: "Peaceful minimalism with natural materials",
    thumbnail: "/japanese-zen-interior.jpg",
  },
  {
    id: "LUXURY_MODERN",
    name: "Luxury Modern",
    description: "Premium finishes, sophisticated palette",
    thumbnail: "/modern-apartment-living-room.png",
  },
  {
    id: "CONTEMPORARY",
    name: "Contemporary",
    description: "Current trends, bold statements",
    thumbnail: "/modern-home-office.png",
  },
  {
    id: "RUSTIC",
    name: "Rustic",
    description: "Natural wood, warm textures, cozy vibes",
    thumbnail: "/industrial-loft-interior.jpg",
  },
  {
    id: "ART_DECO",
    name: "Art Deco",
    description: "Geometric patterns, glamorous details",
    thumbnail: "/beach-house-interior.png",
  },
];

interface StyleGridProps {
  selectedStyle: StyleType | null;
  onSelect: (style: StyleType) => void;
  disabled?: boolean;
  className?: string;
}

export function StyleGrid({ selectedStyle, onSelect, disabled, className }: StyleGridProps) {
  const [expanded, setExpanded] = useState(false);
  const initial = DESIGN_STYLES.slice(0, 4);
  const selected = DESIGN_STYLES.find((style) => style.id === selectedStyle);
  const visible = expanded ? DESIGN_STYLES : selected && !initial.includes(selected) ? [...initial, selected] : initial;
  return (
    <div className={cn("space-y-3", className)}>
      <div role="group" aria-label="Design style" id="studio-style-options" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {visible.map((style) => (
          <button key={style.id} type="button" aria-pressed={selectedStyle === style.id} disabled={disabled}
            onClick={() => onSelect(style.id)}
            className={cn("relative overflow-hidden rounded-xl border bg-card text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60", selectedStyle === style.id ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/60")}>
            <img src={style.thumbnail} alt="" loading="lazy" className="aspect-[5/3] w-full object-cover" />
            <span className="block min-h-11 px-2.5 py-2.5 text-xs font-semibold leading-tight sm:text-sm">{style.name}</span>
            {selectedStyle === style.id && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check aria-hidden="true" className="size-3.5" /></span>}
          </button>
        ))}
      </div>
      <button type="button" disabled={disabled} aria-expanded={expanded} aria-controls="studio-style-options" onClick={() => setExpanded(!expanded)}
        className="min-h-11 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60">
        {expanded ? "Show fewer styles" : "Browse all styles"}
      </button>
    </div>
  );
}
