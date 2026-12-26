import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ipo-reaserch.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "IPOScope India | IPO Research, Mainboard & SME IPO Tracker",
    template: "%s | IPOScope India",
  },
  description: "Explore India IPO calendar updates, Mainboard and SME IPO details, issue dates, subscription information, allotment guidance and company research backed by official disclosures.",
  applicationName: "IPOScope India",
  alternates: { canonical: "/" },
  keywords: ["India IPO", "IPO calendar 2026", "upcoming IPO India", "Mainboard IPO", "SME IPO", "IPO subscription status", "IPO allotment status", "IPO listing date", "IPO price band", "DRHP", "RHP", "IPO company analysis"],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "IPOScope India",
    title: "IPOScope India — Clarity before the IPO noise",
    description: "Official-source-led IPO information, company fundamentals and primary-market research for India.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f9fc",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
