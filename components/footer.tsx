import Link from "next/link";
import { RoomBrand } from "@/components/room-brand";

const groups = [
  { title:"Explore", links:[["/#how-it-works","How it works"],["/pricing","Pricing"],["/about","About RoomAI"]] },
  { title:"Workspace", links:[["/dashboard","Studio"],["/gallery","Gallery"],["/settings","Account"]] },
  { title:"Support", links:[["/help","Help center"],["/contact","Contact"]] },
];

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-12 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <RoomBrand />
            <p className="mt-4 max-w-[16rem] text-sm leading-6 text-muted-foreground">A room-design studio for trying ideas before moving furniture or picking up a paintbrush.</p>
          </div>
          {groups.map(({title,links}) => <div key={title}><p className="mb-2 text-sm font-semibold">{title}</p><ul>{links.map(([href,label]) => <li key={href}><Link href={href} className="inline-flex min-h-10 items-center rounded-sm text-sm text-muted-foreground hover:text-primary">{label}</Link></li>)}</ul></div>)}
        </div>
        <p className="border-t py-5 text-xs text-muted-foreground">© {new Date().getFullYear()} RoomAI</p>
      </div>
    </footer>
  );
}
