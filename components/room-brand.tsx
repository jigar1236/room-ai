import Link from "next/link";
import { ScanLine } from "lucide-react";

export function RoomBrand({ href = "/", onClick }: { href?: string; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} aria-label="RoomAI home" className="inline-flex w-fit items-center gap-2.5 rounded-sm">
      <span className="grid size-9 place-items-center rounded-[10px] bg-primary text-primary-foreground">
        <ScanLine aria-hidden="true" className="size-4.5" strokeWidth={1.7} />
      </span>
      <span className="font-display text-2xl leading-none tracking-tight">RoomAI</span>
    </Link>
  );
}
