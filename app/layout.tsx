import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ipo-reaserch.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "IPOScope India | IPO Research, Mainboard & SME IPO Tracker",
    template: "%s | IPOScope India",
  },
  description: "Track Indian Mainboard and SME IPOs with source-led company research, financial context, subscription updates and clearly labelled unofficial GMP information.",
  applicationName: "IPOScope India",
  keywords: ["IPO India", "Mainboard IPO", "SME IPO", "IPO calendar", "IPO research", "IPO financials", "GMP tracker"],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "IPOScope India",
    title: "IPOScope India — Clarity before the IPO noise",
    description: "A transparent research workspace for India's Mainboard and SME IPO market.",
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
