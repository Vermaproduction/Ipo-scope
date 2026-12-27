import type { MetadataRoute } from "next";

const siteUrl = "https://iposcope-india.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "", priority: 1, changeFrequency: "daily" as const },
    { path: "/ipos", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/ipo-gmp", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/research", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/methodology", priority: 0.6, changeFrequency: "monthly" as const },
  ];
  return routes.map(({ path, priority, changeFrequency }) => ({
    url: new URL(path, siteUrl).toString(),
    lastModified: new Date(),
    changeFrequency,
    priority,
  }));
}
