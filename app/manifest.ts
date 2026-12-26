import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "IPOScope India — IPO Research",
    short_name: "IPOScope",
    description: "India IPO calendar, Mainboard and SME IPO research, official issue updates and educational IPO GMP explainers.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#f7f9fc",
    theme_color: "#315fce",
    categories: ["finance", "business", "education"],
    icons: [
      { src: "/icon-192.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any maskable" }
    ]
  };
}
