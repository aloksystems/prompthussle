import type { MetadataRoute } from "next";
import { festivals } from "@/lib/catalog";

const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://prompthussle.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/explore`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/search`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/upgrade`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/login`, changeFrequency: "monthly", priority: 0.3 },
  ];

  const festivalRoutes: MetadataRoute.Sitemap = festivals.map((festival) => ({
    url: `${base}/festival/${festival.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...festivalRoutes];
}
