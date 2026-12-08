"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RoomBrand } from "@/components/room-brand";

const links = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/help", label: "Help" },
];

export function Navbar() {
  const pathname = usePathname();
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <nav aria-label="Main navigation" className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="flex min-h-16 items-center justify-between gap-3 sm:min-h-20">
          <RoomBrand onClick={close} />
          <div className="hidden items-center gap-7 md:flex">
            {links.map(({href,label}) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="rounded-sm text-sm font-medium text-muted-foreground hover:text-primary">{label}</Link>)}
          </div>
          <div className="flex items-center gap-2">
            {!signedIn && <Link href="/auth/signin" className="hidden rounded-sm px-3 py-2 text-sm font-medium hover:text-primary sm:inline-flex">Sign in</Link>}
            <Button asChild className="h-11 whitespace-nowrap rounded-full px-4 text-xs sm:px-5 sm:text-sm">
              <Link onClick={close} href={signedIn ? "/dashboard" : "/auth/signup"}>{signedIn ? "Open studio" : "Get started"}<ArrowUpRight aria-hidden="true" className="hidden size-3.5 sm:block" /></Link>
            </Button>
            <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-site-menu" onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-full border bg-card md:hidden">
              {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
            </button>
          </div>
        </div>
        <div id="mobile-site-menu" hidden={!open} className="border-t py-2 md:hidden" onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
          {links.map(({href,label}) => <Link onClick={close} key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-accent">{label}</Link>)}
          {!signedIn && <Link onClick={close} href="/auth/signin" className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold hover:bg-accent">Sign in</Link>}
        </div>
      </nav>
    </header>
  );
}
