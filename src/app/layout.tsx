import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { CompareBar } from "@/components/shared/CompareBar";

export const metadata: Metadata = {
  title: {
    default: "PixelMart — Digital Product Marketplace",
    template: "%s | PixelMart",
  },
  description:
    "Discover, purchase, and securely download website templates, Figma UI kits, source-code starters, vector packs, pitch decks, and engineering playbooks.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-canvas text-ink antialiased">
        <AppProviders>
          {children}
          <CompareBar />
        </AppProviders>
      </body>
    </html>
  );
}
