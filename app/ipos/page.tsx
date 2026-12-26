import type { Metadata } from "next";
import Link from "next/link";
import { formatIpoDate, formatRupees, getIpoFeed, type IpoRecord } from "../../lib/ipos";

export const revalidate = 1800;
export const metadata: Metadata = {
  title: "IPO Calendar, GMP & Estimated Gain India",
  description: "Track open, upcoming and recently closed Indian IPOs with issue price, lot size, subscription, reported GMP history and clearly labelled estimated gain.",
  keywords: ["IPO calendar India", "IPO GMP today", "IPO estimated gain", "upcoming IPO", "IPO subscription", "IPO listing price"],
  alternates: { canonical: "/ipos" },
  openGraph: { title: "IPO Calendar & GMP | IPOScope India", description: "IPO issue details, GMP history and transparent estimated-gain calculations." }
};

type ExtendedIpo = IpoRecord & {
  subscription?: { qib?: number | string; nii?: number | string; retail?: number | string; total?: number | string; updated_at?: string };
  gmp?: { value?: number; source?: string; updated_at?: string; history?: Array<{ date: string; value: number; source?: string }> };
  listing_price?: number;
  listing_gain_percent?: number;
};

const inr = (n?: number | null) => n == null || !Number.isFinite(n) ? "Not available" : formatRupees(n);
const pct = (n?: number | null) => n == null || !Number.isFinite(n) ? "Not available" : `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
const dateValue = (s?: string | null) => s ? new Date(`${s}T00:00:00+05:30`).getTime() || 0 : 0;
const safeText = (v?: string | number | null) => v == null || v === "" ? "Not published" : String(v);
function estimatedGain(ipo: ExtendedIpo) {
  const gmp = ipo.gmp?.value;
  const upper = ipo.price_band?.max;
  if (gmp == null || upper == null || upper <= 0) return null;
  return { price: upper + gmp, percent: gmp / upper * 100, lot: ipo.lot_size ? gmp * ipo.lot_size : null };
}
function Subscription({ ipo }: { ipo: ExtendedIpo }) {
  const s = ipo.subscription;
  return <div className="subscription-grid">
    <span>QIB <b>{safeText(s?.qib)}{s?.qib != null ? "x" : ""}</b></span>
    <span>NII <b>{safeText(s?.nii)}{s?.nii != null ? "x" : ""}</b></span>
    <span>Retail <b>{safeText(s?.retail)}{s?.retail != null ? "x" : ""}</b></span>
    <span>Total <b>{safeText(s?.total)}{s?.total != null ? "x" : ""}</b></span>
  </div>;
}
function GmpCell({ ipo }: { ipo: ExtendedIpo }) {
  const history = ipo.gmp?.history || [];
  const estimate = estimatedGain(ipo);
  return <div className="gmp-cell">
    <strong>{ipo.gmp?.value == null ? "Not reported" : inr(ipo.gmp.value)}</strong>
    <details className="history-details">
      <summary>GMP history</summary>
      {history.length ? <ul>{history.slice().sort((a,b)=>dateValue(b.date)-dateValue(a.date)).map((h,i)=><li key={i}><span>{formatIpoDate(h.date)}</span><b>{inr(h.value)}</b>{h.source ? <small>{h.source}</small> : null}</li>)}</ul> : <p>No verified GMP history has been connected for this IPO yet. No value is being guessed.</p>}
      <small>{ipo.gmp?.updated_at ? `Last updated: ${new Date(ipo.gmp.updated_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST` : "Last update: no GMP source record"}</small>
    </details>
    {estimate ? <small className="gain-note">Est. gain: {pct(estimate.percent)} · {estimate.lot == null ? "Lot estimate unavailable" : `${inr(estimate.lot)} / lot`}</small> : <small className="gain-note">Estimated gain: Awaiting a sourced GMP value</small>}
  </div>;
}
function IpoRow({ ipo, closed=false }: { ipo: ExtendedIpo; closed?: boolean }) {
  const upper = ipo.price_band?.max;
  const actualGain = ipo.listing_price != null && upper != null && upper > 0 ? (ipo.listing_price - upper) / upper * 100 : null;
  const min = ipo.min_investment ?? (upper != null && ipo.lot_size ? upper * ipo.lot_size : null);
  const priceBand = ipo.price_band?.text || (ipo.price_band?.min != null && upper != null ? `₹${ipo.price_band.min} – ₹${upper}` : "Not announced");
  return <tr>
    <td className="company-cell"><b>{ipo.brand || ipo.name}</b><small>{ipo.board || "IPO"} · {ipo.name}</small><span className="research-pending">Research status: {ipo.status === "listed" ? "Historical record" : "Evidence review pending"}</span></td>
    <td>{priceBand}</td>
    <td>{ipo.lot_size ? `${ipo.lot_size} shares` : "Not announced"}</td>
    <td>{inr(min)}</td>
    <td><b>{formatIpoDate(ipo.dates?.open)}</b><small>Closes: {formatIpoDate(ipo.dates?.close)}</small></td>
    {!closed ? <td><Subscription ipo={ipo}/></td> : null}
    {!closed ? <td><GmpCell ipo={ipo}/></td> : null}
    {closed ? <td><b>{ipo.listing_price == null ? (ipo.status === "listed" ? "Not in source feed" : "Listing pending") : inr(ipo.listing_price)}</b><small>{ipo.status === "listed" ? "Actual listing price" : "Expected listing date: " + formatIpoDate(ipo.dates?.listing)}</small></td> : null}
    {closed ? <td><b>{actualGain == null ? "Not verifiable" : pct(actualGain)}</b><small>Vs. upper issue price</small></td> : null}
    <td>{ipo.prospectus?.rhp || ipo.prospectus?.drhp ? <a className="textlink" href={ipo.prospectus.rhp || ipo.prospectus.drhp || "#"} target="_blank" rel="noopener noreferrer">Offer document ↗</a> : "—"}</td>
  </tr>;
}
function Section({ title, subtitle, items, closed=false }: { title:string; subtitle:string; items:ExtendedIpo[]; closed?:boolean }) {
  return <section className="ipo-section">
    <div className="section-head"><div><div className="section-kicker">IPOSCOPE TRACKER</div><h2 className="section-title">{title}</h2><div className="section-desc">{subtitle} · {items.length} IPOs</div></div></div>
    {items.length ? <div className="ipo-table-wrap"><table className="ipo-table"><thead><tr>
      <th>IPO / Company</th><th>Price band</th><th>Lot size</th><th>Minimum investment</th><th>Open / Close</th>
      {!closed ? <><th>Subscription</th><th>Reported GMP / Estimated gain</th></> : <><th>Listing price</th><th>Actual listing gain</th></>}
      <th>Source</th>
    </tr></thead><tbody>{items.map(ipo=><IpoRow key={ipo.id || ipo.name} ipo={ipo} closed={closed}/>)}</tbody></table></div> : <div className="panel"><div className="empty-state"><strong>No IPOs in this section in the latest source update</strong><p>The table will populate when the upstream feed reports matching records.</p></div></div>}
  </section>;
}

export default async function IposPage() {
  const feed = await getIpoFeed();
  const all = (feed.issues || []).filter(x=>x && x.name) as ExtendedIpo[];
  const open = all.filter(x=>x.status === "open").sort((a,b)=>dateValue(a.dates?.close)-dateValue(b.dates?.close));
  const upcoming = all.filter(x=>x.status === "upcoming").sort((a,b)=>dateValue(a.dates?.open)-dateValue(b.dates?.open));
  const closed = all.filter(x=>x.status === "awaiting" || x.status === "listed")
    .sort((a,b)=>dateValue(b.dates?.close)-dateValue(a.dates?.close)).slice(0,4);
  const updated = feed.meta?.updated_at ? new Date(feed.meta.updated_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"}) : "Unavailable";
  return <>
    <div className="topbar"><div className="shell"><span><strong>IPOSCOPE INDIA</strong> &nbsp;IPO data & research</span><span>Evidence first · Updated from public feed</span></div></div>
    <header className="header"><div className="shell navrow">
      <Link className="brand" href="/"><span className="brandmark">I</span><span><span className="brandname">IPO<span>Scope</span></span><span className="brandtag">INDIA · MARKET INTELLIGENCE</span></span></Link>
      <nav className="navlinks"><Link href="/">Overview</Link><Link className="active" href="/ipos">IPO Calendar</Link><Link href="/research">Research</Link><Link href="/methodology">Methodology</Link></nav>
      <Link className="btn" href="/">Home ↗</Link>
    </div></header>
    <main className="shell">
      <section className="pagehero"><div className="eyebrow">◷ &nbsp; PRIMARY MARKET TRACKER</div><h1>IPO Calendar & Research</h1>
        <p>Open, upcoming and recently closed IPOs in one clean view. Compare issue terms, subscription status, reported GMP, estimated gain and actual listing outcomes where verified.</p>
      </section>
      <div className="trustband ipo-freshness"><div><strong>{all.length ? "Public IPO feed connected" : "IPO feed temporarily unavailable"}</strong><p>Source timestamp: {updated} IST · Site cache refresh: every 30 minutes. Live subscription and GMP feeds are separate and are shown only when a verifiable source is connected.</p></div><span className="outline-note">Latest 4 closed IPOs only</span></div>
      <Section title="Open IPOs" subtitle="Currently accepting applications, based on source status" items={open}/>
      <Section title="Upcoming IPOs" subtitle="Announced issues with opening and closing dates" items={upcoming}/>
      <Section title="Recently Closed IPOs" subtitle="Latest four closed issues only; listing outcomes shown when published" items={closed} closed/>
      <section className="prose ipo-method">
        <h2>How estimated gain is calculated</h2>
        <p>When a sourced GMP value is available, estimated listing price = upper issue price + reported GMP. Estimated gain percentage = GMP ÷ upper issue price × 100. Estimated gain per lot = GMP × lot size. These are arithmetic scenarios based on an unofficial, volatile grey-market indication—not guaranteed listing prices or returns.</p>
        <h2>Reported GMP and its history</h2>
        <p>Tap “GMP history” in an IPO row to see dated observations, source attribution and the last update time. GMP is not published by NSE or BSE as an official price. If a source and timestamp are unavailable, IPOScope displays “Not reported” instead of inventing a figure.</p>
        <h2>Research status</h2>
        <p>Company research signals will be published only after reviewing offer documents, business history, audited financials, debt, valuation, risks and relevant market data. Until that evidence is recorded, the status remains “Evidence review pending”; no automatic buy/sell instruction is issued.</p>
        <p>Data source for IPO issue facts: <a href="https://rahulgokhale.in/api/" target="_blank" rel="noopener noreferrer">public IPO feed documentation</a>. Verify dates, issue terms and listing outcomes against the issuer and exchange disclosures. Information is educational and may be delayed or incomplete.</p>
      </section>
    </main>
    <footer className="footer"><div className="shell footer-bottom"><span>© {new Date().getFullYear()} IPOScope India</span><span>Educational information · Not an investment recommendation</span></div></footer>
  </>;
}
