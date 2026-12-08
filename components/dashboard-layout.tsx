import type { ReactNode } from "react";
import { Sidebar } from "@/components/sidebar";

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <a href="#studio-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-card focus:p-3">Skip to content</a>
      <Sidebar />
      <main id="studio-content" className="min-w-0 lg:pl-60">
        <div className="mx-auto max-w-7xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5 sm:px-8 sm:pt-8 lg:px-10 lg:pb-12">{children}</div>
      </main>
    </div>
  );
}
