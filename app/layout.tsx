import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: {
    default: "PromptHussle — Festival AI Photos, Ready in One Tap",
    template: "%s | PromptHussle",
  },
  description: "Discover face-preserving AI image prompts for Indian festivals. Pick a look, copy the prompt, and make your festive portrait.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <Providers>
          <SiteHeader />
          <main className="min-h-[65vh]">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
