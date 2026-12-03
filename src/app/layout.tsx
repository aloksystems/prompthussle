import type { Metadata } from "next";
import { Suspense } from "react";
import { RouteLoader } from "@/components/route-loader";
import "./globals.css";

export const metadata: Metadata = {
  title: "PromptHussle — Festival AI Prompts",
  description: "A thoughtfully curated library of festival-ready AI prompts. Find your spark, copy a prompt, make something wonderful.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Suspense><RouteLoader /></Suspense>
        {children}
      </body>
    </html>
  );
}
