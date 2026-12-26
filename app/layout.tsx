import type { Metadata, Viewport } from "next";
import "./globals.css";
import PwaTools from "./components/pwa-tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://iposcope-india.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "IPOScope India | IPO Research, Mainboard & SME IPO Tracker",
    template: "%s | IPOScope India",
  },
  description: "IPOScope India covers upcoming IPOs, Mainboard and SME IPOs, IPO dates, price bands, subscription and allotment updates, company research, plus educational guides to IPO GMP and grey market premium with clear risk disclaimers.",
  applicationName: "IPOScope India",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "IPOScope" },
  icons: { icon: [{ url: "/icon-192.svg", type: "image/svg+xml" }], apple: [{ url: "/icon-192.svg" }] },
  alternates: { canonical: "/" },
  keywords: ["India IPO", "IPO calendar India", "upcoming IPO India", "IPO GMP", "IPO GMP today", "IPO grey market premium", "grey market premium meaning", "GMP in IPO", "Mainboard IPO", "SME IPO", "IPO subscription status", "IPO allotment status", "IPO listing date", "IPO price band", "DRHP", "RHP", "IPO company analysis"],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "IPOScope India",
    title: "IPOScope India — Clarity before the IPO noise",
    description: "India IPO calendar, Mainboard and SME IPO research, official issue updates and educational IPO GMP explainers with transparent limitations.",
    url: siteUrl,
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
      <body>{children}<PwaTools /></body>
    </html>
  );
}
