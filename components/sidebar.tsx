"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { CircleHelp, Images, LayoutGrid, LogOut, UserRound } from "lucide-react";
import { toast } from "sonner";
import { RoomBrand } from "@/components/room-brand";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Studio", icon: LayoutGrid },
  { href: "/gallery", label: "Gallery", icon: Images },
  { href: "/settings", label: "Account", icon: UserRound },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const user = session?.user;
  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const logout = async () => {
    try { await signOut({ callbackUrl: "/auth/signin" }); }
    catch { toast.error("Could not sign out. Please try again."); }
  };

  return (
    <>
      <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur sm:px-8 lg:hidden">
        <RoomBrand />
        <Link href="/help" className="grid size-11 place-items-center rounded-full border bg-card" aria-label="Help center"><CircleHelp aria-hidden="true" className="size-5" /></Link>
      </header>
      <nav aria-label="Studio navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 gap-1 border-t bg-card px-3 pb-[max(0.45rem,env(safe-area-inset-bottom))] pt-2 lg:hidden">
        {links.map(({href,label,icon:Icon}) => <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} className={cn("flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-semibold",active(href) ? "bg-accent text-primary" : "text-muted-foreground hover:bg-secondary")}><Icon className="size-5" aria-hidden="true" />{label}</Link>)}
      </nav>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r bg-sidebar p-5 lg:flex">
        <div className="px-2 py-3"><RoomBrand /></div>
        <p className="mt-10 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Workspace</p>
        <nav aria-label="Studio navigation" className="mt-3 grid gap-1">
          {links.map(({href,label,icon:Icon}) => <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} className={cn("flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold",active(href) ? "bg-accent text-primary" : "text-muted-foreground hover:bg-card hover:text-foreground")}><Icon className="size-4.5" aria-hidden="true" />{label}</Link>)}
        </nav>
        <div className="mt-auto border-t pt-3">
          <Link href="/help" className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground hover:bg-card"><CircleHelp aria-hidden="true" className="size-4.5" /> Help center</Link>
          {user && <><p className="truncate px-3 pt-2 text-xs font-semibold">{user.name || user.email}</p><button type="button" onClick={logout} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm text-muted-foreground hover:bg-card"><LogOut aria-hidden="true" className="size-4.5" /> Sign out</button></>}
        </div>
      </aside>
    </>
  );
}
