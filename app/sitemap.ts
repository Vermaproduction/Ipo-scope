import type { MetadataRoute } from "next";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ipo-reaserch.vercel.app";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/ipos", "/research", "/methodology", "/ipo-gmp"].map((route) => ({
    url: new URL(route, siteUrl).toString(),
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
