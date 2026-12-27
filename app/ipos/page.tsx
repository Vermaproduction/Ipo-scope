import type { Metadata } from "next";
import Link from "next/link";
import { getIpoFeed } from "../../lib/ipos";
import IpoDashboard from "../../components/ipo-dashboard";

export const revalidate = 1800;
export const metadata: Metadata = {
  title: "Live IPO Calendar & Reported GMP India",
  description: "Browse open, upcoming and recently closed Indian IPOs with issue details, subscription data, reported unofficial GMP, source timestamps and transparent data limitations.",
  keywords: ["IPO calendar India", "IPO GMP today", "upcoming IPO India", "live IPO tracker", "IPO subscription", "Mainboard IPO", "SME IPO", "reported IPO GMP"],
  alternates: { canonical: "/ipos" },
  openGraph: { title: "Live IPO Calendar & Reported GMP | IPOScope India", description: "Search IPOs, compare issue details and view source-labelled reported GMP where available." }
};

export default async function IposPage() {
  const feed = await getIpoFeed();
  const issues = (feed.issues || []).filter(x=>x && x.name);
  const updated = feed.meta?.updated_at ? new Date(feed.meta.updated_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"}) : "Unavailable";
  return <>
    <div className="topbar"><div className="shell"><span><strong>IPOSCOPE INDIA</strong> &nbsp;IPO data & research</span><span>Evidence first · Source-labelled information</span></div></div>
    <header className="header"><div className="shell navrow">
      <Link className="brand" href="/"><span className="brandmark">I</span><span><span className="brandname">IPO<span>Scope</span></span><span className="brandtag">INDIA · MARKET INTELLIGENCE</span></span></Link>
      <nav className="navlinks"><Link href="/">Overview</Link><Link className="active" href="/ipos">IPO Calendar</Link><Link href="/ipo-gmp">GMP</Link><Link href="/research">Research</Link><Link href="/methodology">Methodology</Link></nav>
      <Link className="btn" href="/">Home ↗</Link>
    </div></header>
    <main className="shell">
      <section className="pagehero"><div className="eyebrow">◷ &nbsp; PRIMARY MARKET TRACKER</div><h1>IPO Calendar & Live Tracker</h1>
        <p>Find Mainboard and SME IPO records with issue terms, subscription data and reported GMP in a clean, mobile-friendly view. Values are shown only when the source provides them.</p>
      </section>
      <div className="trustband ipo-freshness"><div><strong>{issues.length ? "IPO source feed connected" : "IPO feed temporarily unavailable"}</strong><p>Latest source timestamp: {updated} IST. Subscription and reported GMP are supplied through EJI API when available; missing fields are not filled with estimates.</p></div><span className="outline-note">{issues.length} source records</span></div>
      <IpoDashboard issues={issues} updated={updated}/>
      <section className="prose ipo-method">
        <h2>Reported GMP and its limitations</h2>
        <p>GMP is an unofficial grey-market indication, not an NSE or BSE-published price and not a reliable listing forecast. IPOScope displays it only as a reported third-party observation with source and update time where available. It is not a recommendation, and no return is promised. If the source value is missing, the page shows “Not reported”.</p>
        <h2>Subscription data coverage</h2>
        <p>Subscription figures are supplied by the connected data provider when available. Coverage can differ by exchange, issue and investor category. Check the relevant exchange disclosure for the latest official position.</p>
        <h2>Verify original documents</h2>
        <p>Always verify issue dates, price bands, lot sizes and financial disclosures against the issuer's offer document and official exchange disclosures. Data can be delayed, incomplete or corrected by its original publisher.</p>
        <p><Link className="textlink" href="/methodology">Read our data standards and methodology →</Link></p>
      </section>
    </main>
    <footer className="footer"><div className="shell footer-bottom"><span>© {new Date().getFullYear()} IPOScope India</span><span>Educational information · Not a recommendation</span></div></footer>
  </>;
}
