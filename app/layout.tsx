import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import type React from "react";
import { Toaster } from "sonner";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "RoomAI - AI Interior Design Visualizer",
  description:
    "Transform your spaces with AI-powered interior design visualization. Upload a photo, choose a style, and preview a new look for the same space.",
  keywords: [
    "interior design",
    "AI",
    "home decor",
    "room visualization",
    "design tool",
  ],
};

export const viewport: Viewport = {
  themeColor: "#f7f5ee",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
        <Toaster position="top-center" richColors theme="light" />
        <Analytics />
      </body>
    </html>
  );
}
