import type { Metadata, Viewport } from "next";
import "../globals.css";
import PwaTools from "../components/pwa-tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://iposcope-india.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "IPOScope India | IPO Research, Mainboard & SME IPO Tracker", template: "%s | IPOScope India" },
  description: "IPOScope India covers upcoming IPOs, Mainboard and SME IPOs, IPO dates, price bands, company research and educational IPO GMP analysis with transparent risk disclosures.",
  applicationName: "IPOScope India",
  keywords: ["India IPO", "IPO calendar India", "upcoming IPO India", "IPO GMP", "IPO GMP today", "IPO grey market premium", "Mainboard IPO", "SME IPO"],
  alternates: { canonical: "/" },
  verification: { google: "UV69geM_ZCw0DVA7zSJ_SdHNU-EIZdTtMQ0jfEDY6Uc" },
  openGraph: { type: "website", locale: "en_IN", siteName: "IPOScope India", title: "IPOScope India — IPO calendar and research", description: "India IPO calendar, issue updates and transparent IPO GMP research." },
  robots: { index: true, follow: true }
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f7f9fc" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<PwaTools /></body></html>;
}
