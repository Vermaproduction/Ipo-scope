import type { Metadata } from "next";
import Link from "next/link";
import { formatIpoDate, formatRupees, getIpoFeed, type IpoRecord } from "../../lib/ipos";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "IPO Calendar India — Live Mainboard & SME Issue Updates",
  description: "Browse India IPOs with exchange-sourced dates, price bands, lot sizes, offer-document links and clear data freshness labels.",
  keywords: ["IPO calendar India", "upcoming IPO India", "Mainboard IPO", "SME IPO", "IPO issue dates", "IPO price band"],
  alternates: { canonical: "/ipos" },
  openGraph: { title: "India IPO Calendar | IPOScope India", description: "Mainboard and SME IPO information with source links and update timestamps." }
};

function statusLabel(status?: string | null) {
  const value = (status || "unavailable").toLowerCase();
  if (value === "open") return "Open";
  if (value === "upcoming") return "Upcoming";
  if (value === "awaiting") return "Awaiting listing";
  if (value === "listed") return "Listed";
  return "Status unavailable";
}

function IpoCard({ ipo }: { ipo: IpoRecord }) {
  const band = ipo.price_band?.text || (ipo.price_band?.min != null && ipo.price_band?.max != null
    ? `₹${ipo.price_band.min} – ₹${ipo.price_band.max}`
    : "Not announced");
  const documents = ipo.prospectus?.rhp || ipo.prospectus?.drhp;
  return <article className="feature" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
      <span className="outline-note">{ipo.board || "IPO"}</span>
      <span className="status">{statusLabel(ipo.status)}</span>
    </div>
    <h3>{ipo.brand || ipo.name}</h3>
    {ipo.brand && <small>{ipo.name}</small>}
    <p>{ipo.about || ipo.industry || "Company description has not been added to the source record."}</p>
    <div className="source-list">
      <div className="source-row"><span className="source-copy"><strong>Price band</strong></span><span>{band}</span></div>
      <div className="source-row"><span className="source-copy"><strong>Lot size</strong></span><span>{ipo.lot_size ? `${ipo.lot_size} shares` : "Not announced"}</span></div>
      <div className="source-row"><span className="source-copy"><strong>Minimum bid value</strong></span><span>{formatRupees(ipo.min_investment)}</span></div>
      <div className="source-row"><span className="source-copy"><strong>Opens</strong></span><span>{formatIpoDate(ipo.dates?.open)}</span></div>
      <div className="source-row"><span className="source-copy"><strong>Closes</strong></span><span>{formatIpoDate(ipo.dates?.close)}</span></div>
      <div className="source-row"><span className="source-copy"><strong>Listing</strong></span><span>{formatIpoDate(ipo.dates?.listing)}{ipo.dates?.listing_expected ? " (expected)" : ""}</span></div>
    </div>
    {documents && <a className="textlink" href={documents} target="_blank" rel="noopener noreferrer">View offer document ↗</a>}
  </article>;
}

export default async function IposPage() {
  const feed = await getIpoFeed();
  const issues = (feed.issues || []).filter((item) => item && item.name);
  const groups = [
    { title: "Open for bidding", items: issues.filter((x) => x.status === "open") },
    { title: "Upcoming issues", items: issues.filter((x) => x.status === "upcoming") },
    { title: "Awaiting listing", items: issues.filter((x) => x.status === "awaiting") },
    { title: "Recently listed", items: issues.filter((x) => x.status === "listed") },
  ];
  const updated = feed.meta?.updated_at ? new Date(feed.meta.updated_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : null;
  return <>
    <div className="topbar"><div className="shell"><span><strong>IPOSCOPE INDIA</strong> &nbsp;IPO calendar</span><span>Source-led information</span></div></div>
    <header className="header"><div className="shell navrow">
      <Link className="brand" href="/"><span className="brandmark">I</span><span><span className="brandname">IPO<span>Scope</span></span><span className="brandtag">INDIA · MARKET INTELLIGENCE</span></span></Link>
      <nav className="navlinks"><Link href="/">Overview</Link><Link className="active" href="/ipos">IPO Calendar</Link><Link href="/research">Research</Link><Link href="/methodology">Methodology</Link></nav>
      <Link className="btn" href="/">Home ↗</Link>
    </div></header>
    <main className="shell">
      <section className="pagehero"><div className="eyebrow">◷ &nbsp; PRIMARY MARKET TRACKER</div><h1>IPO Calendar</h1>
        <p>Mainboard and SME issue information, with bidding dates, price bands, lot sizes and offer-document references. Always verify changes against the exchange or issuer.</p>
      </section>
      <section className="metrics" style={{ marginBottom: 24 }}>
        <div className="metric"><div className="metric-top"><span>Open</span></div><strong>{groups[0].items.length}</strong><small>Source status</small></div>
        <div className="metric"><div className="metric-top"><span>Upcoming</span></div><strong>{groups[1].items.length}</strong><small>Source status</small></div>
        <div className="metric"><div className="metric-top"><span>Awaiting listing</span></div><strong>{groups[2].items.length}</strong><small>Source status</small></div>
        <div className="metric"><div className="metric-top"><span>Recently listed</span></div><strong>{groups[3].items.length}</strong><small>Last 120 days in feed</small></div>
      </section>
      <div className="trustband" style={{ marginBottom: 28 }}><div><strong>{issues.length ? "IPO data feed connected" : "IPO data is temporarily unavailable"}</strong><p>{updated ? `Source updated: ${updated} IST. Data is refreshed at most hourly on this site.` : "The upstream source could not be reached. Please retry later; no sample records are shown."}</p></div><span className="outline-note">Daily source · cached hourly</span></div>
      {groups.map((group) => <section key={group.title} style={{ marginBottom: 38 }}>
        <div className="section-head"><div><div className="section-kicker">MARKET STATUS</div><h2 className="section-title">{group.title}</h2><div className="section-desc">{group.items.length} issue{group.items.length === 1 ? "" : "s"} in source feed</div></div></div>
        {group.items.length ? <div className="feature-grid">{group.items.map((ipo) => <IpoCard key={ipo.id || ipo.name} ipo={ipo} />)}</div> : <div className="panel"><div className="empty-state"><strong>No {group.title.toLowerCase()} issues in the latest source update</strong><p>This is a source result, not a prediction. The calendar updates when the source publishes new records.</p></div></div>}
      </section>)}
      <section className="prose" style={{ marginBottom: 36 }}>
        <p>Data source: <a href="https://rahulgokhale.in/pm/ipos/" target="_blank" rel="noopener noreferrer">Rahul Gokhale IPO tracker</a>, which attributes issue facts to NSE, BSE and SEBI public disclosures. <a href="https://rahulgokhale.in/api/" target="_blank" rel="noopener noreferrer">API documentation and field definitions</a>. Original exchange and issuer documents prevail.</p>
        <p>IPOScope does not publish live GMP quotes or listing-return predictions. GMP is unofficial and is not an exchange-published metric.</p>
      </section>
    </main>
    <footer className="footer"><div className="shell footer-bottom"><span>© {new Date().getFullYear()} IPOScope India</span><span>Information only · Not investment advice</span></div></footer>
  </>;
}
